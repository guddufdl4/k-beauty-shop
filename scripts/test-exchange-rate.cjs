const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const ts = require('typescript');
const NOW = '2026-12-16T03:00:00.000Z'; // Noon KST.
class Clock extends Date {
  constructor(...args) { super(...(args.length ? args : [NOW])); }
  static now() { return Date.parse(NOW); }
}
function load(file, deps) {
  const module = { exports: {} };
  vm.runInNewContext(ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
  }).outputText, {
    module, exports: module.exports,
    require: name => name in deps ? deps[name] : require(name),
    Date: Clock, Blob, Request, Response, Headers, AbortSignal, URL, console,
    process, Buffer, setTimeout, clearTimeout,
  });
  return module.exports;
}
const plain = value => JSON.parse(JSON.stringify(value));
const policy = load('src/lib/exchange-rate-policy.ts', {});
assert.equal(policy.applyExchangeRate(1320), 1350);
assert.equal(policy.applyExchangeRate(1350), 1350);
assert.equal(policy.applyExchangeRate(1400.234), 1400.23);
for (const bad of [NaN, Infinity, 0, -1]) assert.throws(() => policy.applyExchangeRate(bad));
assert.equal(policy.koreaDay('2026-12-15T14:59:59Z'), '2026-12-15');
assert.equal(policy.koreaDay('2026-12-15T15:00:00Z'), '2026-12-16');
const hanaQuote = (patch = {}) => ({
  rate: 1400.23, date: '2026-12-16', publishedAt: '2026-12-16T02:58:00.000Z', sourceRound: 341, ...patch,
});
const hanaState = (patch = {}) => ({
  marketRate: 1470.5, appliedRate: 1470.5, rateDate: '2026-12-16',
  checkedAt: '2026-12-16T02:59:00.000Z', attemptedAt: '2026-12-16T02:59:00.000Z', error: null,
  source: 'hana', publishedAt: '2026-12-16T02:58:00.000Z', sourceRound: 341, ...patch,
});
const legacyState = (patch = {}) => ({
  marketRate: 1460.7, appliedRate: 1460.7, rateDate: '2026-12-15',
  checkedAt: '2026-12-16T00:00:00.000Z', attemptedAt: '2026-12-16T00:00:00.000Z', error: null,
  source: 'frankfurter', ...patch,
});
function deferred() {
  let resolve, reject;
  const promise = new Promise((yes, no) => { resolve = yes; reject = no; });
  return { promise, resolve, reject };
}
function harness(initial = policy.INITIAL_EXCHANGE_RATE) {
  let stored = plain(initial), provider = async () => hanaQuote(), uploadFails = false;
  const invalidations = [], calls = { provider: 0, uploads: 0, downloads: 0 };
  const storage = {
    async download(path) {
      assert.equal(path, 'exchange-rate.json'); calls.downloads += 1;
      return { data: new Blob([JSON.stringify(stored)]), error: null };
    },
    async upload(path, body, options) {
      assert.equal(path, 'exchange-rate.json'); assert.equal(options.upsert, true); assert.equal(options.cacheControl, '0');
      calls.uploads += 1;
      if (uploadFails) return { error: { message: 'storage unavailable' } };
      stored = JSON.parse(typeof body === 'string' ? body : await body.text());
      return { error: null };
    },
  };
  const service = load('src/lib/exchange-rate.ts', {
    'server-only': {},
    'next/cache': { unstable_cache: fn => fn, revalidateTag: (tag, profile) => invalidations.push({ tag, profile: plain(profile) }) },
    '@/lib/supabase/service': { createServiceClient: () => ({ storage: { from: bucket => { assert.equal(bucket, 'site-config'); return storage; } } }) },
    './exchange-rate-policy': policy,
    './exchange-rate-hana': { fetchHanaRate: async (...args) => { calls.provider += 1; return provider(...args); } },
  });
  return {
    service, calls, invalidations,
    get stored() { return plain(stored); }, set stored(value) { stored = plain(value); },
    set provider(value) { provider = value; }, set uploadFails(value) { uploadFails = value; },
  };
}
async function testService() {
  const fresh = harness();
  const confirmed = await fresh.service.refreshExchangeRate(true);
  assert.equal(confirmed.appliedRate, 1400.23); assert.equal(confirmed.marketRate, 1400.23);
  assert.equal(confirmed.rateDate, '2026-12-16'); assert.equal(confirmed.source, 'hana');
  assert.equal(confirmed.publishedAt, hanaQuote().publishedAt); assert.equal(confirmed.sourceRound, 341);
  assert.equal(confirmed.checkedAt, NOW); assert.equal(confirmed.attemptedAt, NOW); assert.equal(confirmed.error, null);
  assert.deepEqual(fresh.stored, plain(confirmed));
  assert.deepEqual(fresh.invalidations, [{ tag: 'exchange-rate', profile: { expire: 0 } }]);
  await fresh.service.refreshExchangeRate();
  assert.equal(fresh.calls.provider, 1, 'same-KST-day Hana cron is idempotent'); assert.equal(fresh.calls.uploads, 1);
  fresh.provider = async () => hanaQuote({ rate: 1320, sourceRound: 342, publishedAt: NOW });
  const floor = await fresh.service.refreshExchangeRate(true);
  assert.equal(floor.marketRate, 1320, 'retain bank observation when the floor applies'); assert.equal(floor.appliedRate, 1350);
  assert.equal(floor.sourceRound, 342); assert.equal(fresh.calls.provider, 2, 'manual refresh can read later same-day notices');
  fresh.provider = async () => { throw new Error('same-clock manual attempt fails'); };
  const sameClockFailure = await fresh.service.refreshExchangeRate(true);
  assert.equal(sameClockFailure.appliedRate, 1350); assert.equal(sameClockFailure.source, 'hana');
  assert.equal(sameClockFailure.sourceRound, 342); assert.equal(sameClockFailure.publishedAt, NOW);
  assert.ok(sameClockFailure.error, 'an unchanged checkedAt cannot disguise a failed manual retry as a concurrent success');
  fresh.provider = async () => hanaQuote({ rate: 1410, sourceRound: 343, publishedAt: NOW });
  const recovered = await fresh.service.refreshExchangeRate(true);
  assert.equal(recovered.appliedRate, 1410); assert.equal(recovered.error, null);
  for (const previous of [legacyState(), { ...legacyState(), source: undefined }]) {
    const migrated = harness(previous), result = await migrated.service.refreshExchangeRate();
    assert.equal(migrated.calls.provider, 1, 'same-day legacy check cannot suppress source migration');
    assert.equal(result.source, 'hana'); assert.equal(result.appliedRate, hanaQuote().rate); assert.equal(result.sourceRound, 341);
  }
  const failed = harness(legacyState());
  failed.provider = async () => { throw new Error('bank unavailable'); };
  const retained = await failed.service.refreshExchangeRate(true);
  for (const key of ['appliedRate', 'marketRate', 'source', 'rateDate', 'checkedAt']) assert.equal(retained[key], legacyState()[key]);
  assert.equal(retained.attemptedAt, NOW); assert.ok(retained.error);
  assert.equal(retained.publishedAt, undefined); assert.equal(retained.sourceRound, undefined);

  // A separate worker/cron can save a newer notice while this request waits.
  const racing = harness(legacyState()), gate = deferred(), started = deferred();
  racing.provider = () => { started.resolve(); return gate.promise; };
  const pendingFailure = racing.service.refreshExchangeRate(true);
  await started.promise;
  const latest = hanaState({ appliedRate: 1480.9, marketRate: 1480.9, sourceRound: 400, publishedAt: NOW, checkedAt: NOW });
  racing.stored = latest;
  gate.reject(new Error('late failed fetch'));
  const keptLatest = await pendingFailure;
  for (const key of ['appliedRate', 'marketRate', 'rateDate', 'checkedAt', 'source', 'publishedAt', 'sourceRound']) {
    assert.equal(keptLatest[key], latest[key], 'failure retains latest stored ' + key);
    assert.equal(racing.stored[key], latest[key], 'failure cannot roll storage back: ' + key);
  }
  // Notice order depends on date/round, not the numerical exchange rate.
  for (const stale of [
    hanaQuote({ rate: 1499, sourceRound: 340, publishedAt: '2026-12-16T02:57:00.000Z' }),
    hanaQuote({ rate: 1499, sourceRound: 340 }), // Equal publication time: round breaks the tie.
    hanaQuote({ rate: 1499, date: '2026-12-15', sourceRound: 999, publishedAt: '2026-12-15T08:00:00.000Z' }),
  ]) {
    const ordered = harness(hanaState()); ordered.provider = async () => stale;
    const result = await ordered.service.refreshExchangeRate(true);
    for (const key of ['appliedRate', 'marketRate', 'rateDate', 'source', 'publishedAt', 'sourceRound']) {
      assert.equal(result[key], hanaState()[key], 'older notice cannot replace ' + key); assert.equal(ordered.stored[key], hanaState()[key]);
    }
  }
  const overlapping = harness(legacyState()), slow = deferred(), slowStarted = deferred();
  overlapping.provider = () => { slowStarted.resolve(); return slow.promise; };
  const pendingOldSuccess = overlapping.service.refreshExchangeRate(true);
  await slowStarted.promise;
  overlapping.stored = latest; slow.resolve(hanaQuote());
  assert.equal((await pendingOldSuccess).appliedRate, latest.appliedRate);
  assert.equal(overlapping.stored.sourceRound, latest.sourceRound, 'late success cannot overwrite newer saved notice');
  const writeFailure = harness(legacyState()); writeFailure.uploadFails = true;
  await assert.rejects(() => writeFailure.service.refreshExchangeRate(true));
  assert.deepEqual(writeFailure.stored, legacyState());
  assert.equal(writeFailure.invalidations.length, 0, 'do not invalidate cache for an unpersisted rate');
}
async function testRoutes() {
  const json = (data, init) => ({ data, status: init?.status ?? 200, headers: init?.headers });
  let actor = { user: null, profile: null }, reads = 0, refreshes = 0, failure = false, responseState = hanaState();
  const admin = load('src/app/api/admin/exchange-rate/route.ts', {
    'next/server': { NextResponse: { json } },
    '@/lib/supabase/auth-helpers': { getSessionProfile: async () => actor },
    '@/lib/exchange-rate': {
      readExchangeRate: async () => { reads += 1; if (failure) throw new Error('storage failure'); return responseState; },
      refreshExchangeRate: async force => { refreshes += 1; assert.equal(force, true); if (failure) throw new Error('refresh failure'); return responseState; },
    },
  });
  for (const profile of [null, { role: 'customer' }, { role: 'wholesale' }, { role: 'customer', staff_scope: 'members' }]) {
    actor = { user: profile ? { id: 'buyer' } : null, profile };
    assert.equal((await admin.GET()).status, 403); assert.equal((await admin.POST()).status, 403);
  }
  assert.equal(reads, 0); assert.equal(refreshes, 0);
  actor = { user: { id: 'admin' }, profile: { role: 'admin' } };
  assert.equal((await admin.GET()).status, 200);
  const refreshed = await admin.POST(); assert.equal(refreshed.status, 200); assert.equal(refreshed.headers['Cache-Control'], 'no-store');
  responseState = { ...responseState, error: 'Hana lookup failed; previous normal quote retained' };
  assert.equal((await admin.POST()).status, 502);
  failure = true; assert.equal((await admin.GET()).status, 503); assert.equal((await admin.POST()).status, 503);
  let cronCalls = 0;
  const cron = load('src/app/api/cron/exchange-rate/route.ts', {
    'next/server': { NextResponse: { json } },
    '@/lib/exchange-rate': { refreshExchangeRate: async force => { assert.notEqual(force, true); cronCalls += 1; return hanaState(); } },
  });
  const previousSecret = process.env.CRON_SECRET;
  try {
    delete process.env.CRON_SECRET;
    assert.equal((await cron.GET(new Request('https://test/api'))).status, 401);
    process.env.CRON_SECRET = 'test-secret';
    for (const header of [undefined, 'Bearer wrong', 'Bearer test-secret-extra']) {
      assert.equal((await cron.GET(new Request('https://test/api', { headers: header ? { authorization: header } : {} }))).status, 401);
    }
    assert.equal(cronCalls, 0);
    assert.equal((await cron.GET(new Request('https://test/api', { headers: { authorization: 'Bearer test-secret' } }))).status, 200);
    assert.equal(cronCalls, 1);
  } finally {
    if (previousSecret === undefined) delete process.env.CRON_SECRET; else process.env.CRON_SECRET = previousSecret;
  }
}
(async () => {
  await testService(); await testRoutes();
  console.log('PASS FX: 1350 floor, KST day, Hana provenance/source migration, daily/manual refresh, failure retention, concurrent newer notices, date/round ordering, storage failure, immediate cache invalidation and admin/cron authorization.');
})().catch(error => { console.error(error); process.exitCode = 1; });
