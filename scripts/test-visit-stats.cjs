const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const assert = require('node:assert/strict');
const RealDate = Date;
const instant = '2026-10-07T07:00:00Z'; // 16:00 KST
class Clock extends RealDate {
  constructor(...args) { super(...(args.length ? args : [instant])); }
  static now() { return new RealDate(instant).getTime(); }
}
const missingRpc = { data: null, error: { code: 'PGRST202' } };
let rows, rpcResult, count, failPage, rejectPage, rejectRpc, configured;
let calls, rpcCalls, active, maxActive;
function reset() {
  rows = [];
  rpcResult = missingRpc;
  count = undefined;
  failPage = rejectPage = rejectRpc = false;
  configured = true;
  calls = rpcCalls = active = maxActive = 0;
}
function query() {
  let start, end;
  return {
    select() { return this; },
    gte(_key, value) { start = value; return this; },
    lt(_key, value) { end = value; return this; },
    order() { return this; },
    async range(from, to) {
      calls += 1;
      active += 1;
      maxActive = Math.max(maxActive, active);
      await new Promise(setImmediate);
      active -= 1;
      if (rejectPage) throw new Error('transport failure');
      return {
        data: rows.filter(row => new RealDate(row.visited_at) >= new RealDate(start) &&
          new RealDate(row.visited_at) < new RealDate(end)).slice(from, to + 1),
        error: failPage ? { code: 'XX000' } : null,
        count,
      };
    },
  };
}
const service = {
  from: query,
  async rpc(name, args) {
    rpcCalls += 1;
    assert.equal(name, 'get_storefront_visit_stats');
    assert.equal(args.p_now, new RealDate(instant).toISOString());
    if (rejectRpc) throw new Error('transport failure');
    return rpcResult;
  },
};
const mod = { exports: {} };
vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/admin/visits.ts', 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText, {
  exports: mod.exports, module: mod, Date: Clock, Intl,
  require: () => ({ createServiceClient: () => configured ? service : null }),
});
const stats = mod.exports.getStorefrontVisitStats;
const plain = value => JSON.parse(JSON.stringify(value));
const sample = (visited_at, visitor_key) => ({ visited_at, visitor_key });
const boundaryRows = [
  sample('2026-09-07T14:59:59Z', 'outside'),
  sample('2026-09-07T15:00:00Z', 'repeat'),
  sample('2026-09-30T14:59:59Z', 'month-only'),
  sample('2026-09-30T15:00:00Z', 'week-only'),
  sample('2026-10-06T07:59:59Z', 'day-only'),
  sample('2026-10-06T08:00:00Z', 'repeat'),
  sample('2026-10-06T14:59:59Z', 'midnight'),
  sample('2026-10-06T15:00:00Z', 'midnight'),
  sample('2026-10-07T06:00:00Z', 'repeat'),
  sample('2026-10-07T06:01:00Z', 'other'),
  sample('2026-10-07T06:02:00Z', 'repeat'),
  sample('2026-10-07T07:59:59Z', 'in-hour'),
  sample('2026-10-07T08:00:00Z', 'next-hour'),
  sample('2026-10-07T15:00:00Z', 'outside'),
  sample('2026-10-07T06:00:00Z', ''),
  sample('2026-10-07T06:00:00Z', null),
];
const bucket = (key, visitors, views) => ({ key, visitors, views });
// Hand-counted equivalent of legacy Set unions: a browser appearing across
// multiple dates/hours counts once in each period, while each view remains.
const boundaryAggregate = {
  days: [bucket('2026-09-08', 1, 1), bucket('2026-09-30', 1, 1),
    bucket('2026-10-01', 1, 1), bucket('2026-10-06', 3, 3), bucket('2026-10-07', 5, 6)],
  hours: [bucket('2026-10-06T17', 1, 1), bucket('2026-10-06T23', 1, 1),
    bucket('2026-10-07T00', 1, 1), bucket('2026-10-07T15', 2, 3), bucket('2026-10-07T16', 1, 1)],
  totals: { '24h': { visitors: 4, views: 7 }, '7d': { visitors: 7, views: 10 }, '30d': { visitors: 8, views: 12 } },
};
(async () => {
  reset();
  rows = boundaryRows;
  const legacy = plain(await stats());
  assert.equal(legacy.available, true);
  assert.equal(legacy.todayVisitors, 5);
  assert.equal(legacy.todayViews, 6);
  assert.equal(legacy.yesterdayVisitors, 3);
  assert.equal(legacy.last30DaysChart.length, 30);
  assert.equal(legacy.last30DaysChart[0].key, '2026-09-08');
  assert.equal(legacy.last30DaysChart[0].views, 1);
  assert.equal(legacy.last30DaysChart[1].views, 0);
  assert.equal(legacy.last7Days[0].date, '2026-10-07');
  assert.equal(legacy.last7DaysChart[0].key, '2026-10-01');
  assert.equal(legacy.last7DaysChart[6].label, '오늘');
  assert.equal(legacy.last7DaysChart[5].label, '어제');
  assert.equal(legacy.last24Hours.length, 24);
  assert.equal(legacy.last24Hours[0].key, '2026-10-06T17');
  assert.equal(legacy.last24Hours[23].key, '2026-10-07T16');
  assert.equal(legacy.last24Hours[23].views, 1); // whole current hour
  assert.equal(legacy.last24Hours.find(hour => hour.key === '2026-10-07T00').dateLabel, '10.7.');
  assert.deepEqual(legacy.totals, boundaryAggregate.totals);

  reset();
  rpcResult = { data: boundaryAggregate, error: null };
  assert.deepEqual(plain(await stats()), legacy);
  assert.equal(rpcCalls, 1);
  assert.equal(calls, 0);

  reset();
  rpcResult = { data: { days: [], hours: [], totals: { '24h': { visitors: 0, views: 0 }, '7d': { visitors: 0, views: 0 }, '30d': { visitors: 0, views: 0 } } }, error: null };
  const empty = await stats();
  assert.equal(empty.available, true);
  assert.equal(empty.last30DaysChart.length, 30);
  assert.equal(empty.last24Hours.length, 24);
  assert.equal(empty.todayViews, 0);

  // Missing or malformed count cannot produce width NaN and an infinite loop.
  for (const invalidCount of [undefined, null, NaN, Infinity, -1, 2.5]) {
    reset();
    count = invalidCount;
    rows = Array.from({ length: 1005 }, (_, i) => sample('2026-10-07T06:00:00Z', 'v' + i));
    const result = await stats();
    assert.equal(result.todayViews, 1005);
    assert.equal(result.totals['30d'].visitors, 1005);
    assert.equal(calls, 2); // stop at partial page without another empty query
  }

  reset();
  count = 5505;
  rows = Array.from({ length: count }, (_, i) => sample('2026-10-07T06:00:00Z', 'v' + i));
  assert.equal((await stats()).todayViews, 5505);
  assert.equal(calls, 6);
  assert.equal(maxActive, 4);

  reset();
  count = 1000; // visits appended since first count must not be truncated
  rows = Array.from({ length: 2100 }, (_, i) => sample('2026-10-07T06:00:00Z', 'v' + i));
  assert.equal((await stats()).todayViews, 2100);
  assert.equal(calls, 3);

  for (const error of [{ code: '42501' }, { code: '57014' }]) {
    reset();
    rpcResult = { data: null, error };
    assert.equal((await stats()).available, false);
    assert.equal(calls, 0);
  }
  for (const malformed of [null, {}, { ...boundaryAggregate, days: [bucket('not-a-date', 1, 1)] },
    { ...boundaryAggregate, hours: [bucket('2026-10-07T16', 2, 1)] }]) {
    reset();
    rpcResult = { data: malformed, error: null };
    assert.equal((await stats()).available, false);
    assert.equal(calls, 0);
  }
  for (const failure of ['rpc', 'page-error', 'page-rejection', 'unconfigured']) {
    reset();
    rejectRpc = failure === 'rpc';
    failPage = failure === 'page-error';
    rejectPage = failure === 'page-rejection';
    configured = failure !== 'unconfigured';
    assert.equal((await stats()).available, false);
  }
  console.log('PASS visit stats: legacy/RPC parity, KST window boundaries, distinct unions, sparse zero-fill, bounded pagination, appended rows, malformed counts/payloads and failures');
})().catch(error => { console.error(error); process.exitCode = 1; });
