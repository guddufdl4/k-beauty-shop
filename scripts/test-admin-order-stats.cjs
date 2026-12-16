const fs = require('fs');
const vm = require('vm');
const ts = require('typescript');
const assert = require('node:assert/strict');

function load(imports) {
  const exports = {};
  vm.runInNewContext(ts.transpileModule(fs.readFileSync('src/lib/admin/orders.ts', 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, { exports, require: name => imports[name] ?? {}, Date, Intl, Map, URLSearchParams, console });
  return exports;
}

const rows = Array.from({ length: 1207 }, (_, i) => ({
  id: `order-${i}`, order_number: `QT-${i}`, user_id: i % 2 ? 'repeat-customer' : null,
  status: ['pending', 'paid', 'cancelled', 'shipped'][i % 4],
  payment_provider: i % 3 === 0 ? 'quote' : 'stripe',
  deleted_at: i % 7 === 0 ? '2026-12-15T00:00:00Z' : null,
  total: 100, created_at: '2026-12-14T00:00:00Z', shipping_address: {},
}));
const tally = values => ({
  total: values.length,
  pending: values.filter(row => row.status === 'pending').length,
  paid: values.filter(row => row.status === 'paid').length,
  quotes: values.filter(row => row.payment_provider === 'quote').length,
});
const plain = value => JSON.parse(JSON.stringify(value));
let configured = true;
let serviceAvailable = true;
let safeClientReads = 0;
let mode = 'normal';
let headReads = 0;
let fullReads = 0;
let demoReads = 0;
let inFlight = 0;
let maxInFlight = 0;
const demo = [
  { order_number: 'DEMO-1', status: 'pending', total: 10, created_at: '2026-12-14T00:00:00Z', shipping_address: {} },
  { order_number: 'DEMO-2', status: 'paid', total: 20, created_at: '2026-12-14T00:00:00Z', shipping_address: {} },
];
const service = {
  from(table) {
    assert.equal(table, 'orders', 'stats must count order rows without multiplicative joins');
    const filters = [];
    let columns = '';
    let head = false;
    const query = {
      select(value, options) {
        columns = value;
        head = Boolean(options?.head);
        if (head) assert.equal(options.count, 'exact');
        return query;
      },
      is(key, value) { filters.push([key, value]); return query; },
      eq(key, value) { filters.push([key, value]); return query; },
      order() { return query; },
      async range(start, end) {
        fullReads += 1;
        assert.notEqual(mode, 'normal', 'normal stats must not download full order rows');
        if (mode === 'unavailable' || (mode === 'legacy' && columns.includes('deleted_at'))) {
          return { data: null, error: { message: 'unavailable column or database' } };
        }
        return {
          data: rows.slice(start, end + 1).map(row => mode === 'legacy' ? { ...row, deleted_at: undefined } : row),
          error: null,
        };
      },
      then(resolve, reject) {
        assert.equal(head, true, 'unbounded order payload request');
        const count = rows.filter(row => filters.every(([key, value]) => row[key] === value)).length;
        headReads += 1;
        inFlight += 1;
        maxInFlight = Math.max(maxInFlight, inFlight);
        return Promise.resolve().then(() => {
          inFlight -= 1;
          if (mode === 'legacy' || mode === 'unavailable') return { count: null, error: { message: 'count failed' } };
          if (mode === 'partial' && filters.some(([key]) => key === 'status')) return { count: null, error: null };
          if (mode === 'count-error' && filters.some(([key]) => key === 'payment_provider')) return { count: null, error: { message: 'temporary failure' } };
          return { count, error: null };
        }).then(resolve, reject);
      },
    };
    return query;
  },
};
const orders = load({
  '@/lib/supabase/config': { isSupabaseConfigured: () => configured },
  '@/lib/supabase/service': { createServiceClient: () => serviceAvailable ? service : null },
  '@/lib/supabase/safe-server': { createSafeClient: async () => { safeClientReads += 1; return service; } },
  '@/lib/cart': { readDemoOrders: async () => { demoReads += 1; return demo; } },
});

(async () => {
  const active = tally(rows.filter(row => row.deleted_at === null));
  assert.deepEqual(plain(await orders.getAdminOrderStats()), active);
  assert.equal(headReads, 4);
  assert.equal(fullReads, 0);
  assert.equal(maxInFlight, 4, 'independent counts should not create a request waterfall');
  assert.equal(demoReads, 0);

  // Repeated customers and overlapping paid/quote categories still count orders,
  // while soft-deleted rows never contribute to any statistic.
  assert(active.total > 1000);
  assert(active.paid > 0 && active.quotes > 0);
  serviceAvailable = false;
  assert.deepEqual(plain(await orders.getAdminOrderStats()), active);
  assert.equal(safeClientReads, 1, 'preserve cookie/RLS client fallback without service credentials');
  serviceAvailable = true;

  const savedRows = rows.splice(0);
  assert.deepEqual(plain(await orders.getAdminOrderStats()), { total: 0, pending: 0, paid: 0, quotes: 0 });
  assert.equal(fullReads, 0, 'valid empty counts must not trigger the fallback');
  rows.push(...savedRows);

  for (const fallback of ['partial', 'count-error']) {
    mode = fallback;
    fullReads = 0;
    assert.deepEqual(plain(await orders.getAdminOrderStats()), active);
    assert.equal(fullReads, 3, 'fallback must include all history beyond two 500-row batches');
  }
  mode = 'legacy';
  assert.deepEqual(plain(await orders.getAdminOrderStats()), tally(rows), 'legacy schemas treat every order as active');

  mode = 'unavailable';
  assert.deepEqual(plain(await orders.getAdminOrderStats()), { total: 2, pending: 1, paid: 1, quotes: 0 });
  const before = headReads;
  configured = false;
  assert.deepEqual(plain(await orders.getAdminOrderStats()), { total: 2, pending: 1, paid: 1, quotes: 0 });
  assert.equal(headReads, before, 'unconfigured demo mode must not query Supabase');

  console.log('PASS exact active-order counts beyond 1,000 rows, overlapping statuses/quote provider, parallel payload-free queries, RLS client fallback, incomplete/error count recovery, legacy schema and demo mode.');
})().catch(error => { console.error(error); process.exitCode = 1; });
