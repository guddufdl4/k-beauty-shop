const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');

// Small sanitized excerpt of the actual official USD response. The values are a
// historical test fixture, never a runtime fallback or a configured shop rate.
function fixture({ baseDate = '20261216', postedDate = '2026년12월16일', time = '14시08분00초', round = '551', currency = '미국 USD', baseRate = '1,348.60', conversion = '1.0000' } = {}) {
  return `<script>var regYmdt = "${baseDate}";</script>
    <p class="txtRateBox"><span class="fl"><em>기준일</em> : <strong>${baseDate.slice(0,4)}년${baseDate.slice(4,6)}월${baseDate.slice(6,8)}일</strong>
    <em>고시일시</em> : <strong>${postedDate}</strong> <strong>${time}</strong><strong>(${round}회차)</strong></span>
    <span class="fr"><em>조회시각</em> : <strong>2026년12월16일 14시08분52초</strong></span></p>
    <table class="tblBasic"><thead><tr><th rowspan="3">통화</th><th colspan="4">현찰</th><th colspan="2">송금</th><th rowspan="3">외화<br>수표<br>파실때</th><th rowspan="3">매매<br>기준율</th><th rowspan="3">환가<br>료율</th><th rowspan="3">미화<br>환산율</th></tr></thead>
    <tbody><tr><td><a><u>${currency}</u></a></td><td>1,372.20</td><td>1.75</td><td>1,325.00</td><td>1.75</td><td>1,361.80</td><td>1,335.40</td><td>1,333.14</td><td>${baseRate}</td><td>6.03781</td><td>${conversion}</td></tr></tbody></table>`;
}

let fetchImpl = async () => { throw Error('No fetch fixture configured'); };
let timeoutBudget = 0;
let simulateTimeout = false;
const mod = { exports: {} };
const code = ts.transpileModule(fs.readFileSync(path.join(__dirname, '../src/lib/exchange-rate-hana.ts'), 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
vm.runInNewContext(code, {
  module: mod,
  exports: mod.exports,
  require: name => { assert.equal(name, 'server-only'); return {}; },
  Date,
  URLSearchParams,
  fetch: (...args) => fetchImpl(...args),
  AbortSignal: {
    timeout(ms) {
      timeoutBudget = ms;
      const controller = new AbortController();
      if (simulateTimeout) queueMicrotask(() => controller.abort(new DOMException('Timed out', 'TimeoutError')));
      return controller.signal;
    },
  },
});
const hana = mod.exports;
const now = new Date('2026-12-16T05:10:00Z');
const normalized = value => JSON.parse(JSON.stringify(value));
const parsed = hana.parseHanaRate(fixture(), now);
assert.deepEqual(normalized(parsed), { rate: 1348.6, date: '2026-12-16', publishedAt: '2026-12-16T05:08:00.000Z', sourceRound: 551 });
assert.notEqual(parsed.rate, 1372.20, 'Must not select the cash purchase rate');
assert.notEqual(parsed.rate, 1361.80, 'Must not select the outbound transfer rate');
assert.equal(hana.parseHanaRate(fixture({ baseDate: '20261215', postedDate: '2026년12월16일', time: '06시37분26초', round: '933' }), now).date, '2026-12-15', 'An overnight final posting may have a different base date');
assert.equal(hana.parseHanaRate(fixture({ baseDate: '20261211', postedDate: '2026년12월14일', time: '07시02분49초', round: '1307' }), now).sourceRound, 1307, 'Weekend rollover retains the actual bank metadata');

for (const [description, html] of [
  ['cash/column layout changed', fixture().replace('<td>1.75</td>', '')],
  ['missing USD row', fixture({ currency: '호주 AUD' })],
  ['ambiguous USD rows', fixture().replace('</tbody>', fixture().match(/<tbody>([\s\S]*?)<\/tbody>/)[1] + '</tbody>')],
  ['missing base-rate header', fixture().replace('매매<br>기준율', '기타')],
  ['changed header column width', fixture().replace('colspan="4"', 'colspan="3"')],
  ['same-count reordered base/cheque columns', fixture().replace('<th rowspan="3">외화<br>수표<br>파실때</th><th rowspan="3">매매<br>기준율</th>', '<th rowspan="3">매매<br>기준율</th><th rowspan="3">외화<br>수표<br>파실때</th>')],
  ['missing publication metadata', fixture().replace('고시일시', '기타')],
  ['mismatched script date', fixture().replace('var regYmdt = "20261216"', 'var regYmdt = "20261215"')],
  ['impossible calendar date', fixture({ baseDate: '20260230', postedDate: '2026년02월30일' })],
  ['invalid time', fixture({ time: '24시08분00초' })],
  ['invalid round', fixture({ round: '0' })],
  ['future base date', fixture({ baseDate: '20261217', postedDate: '2026년12월17일' })],
  ['future publication time', fixture({ time: '15시08분00초' })],
  ['publication before base day', fixture({ postedDate: '2026년12월15일' })],
  ['stale base date', fixture({ baseDate: '20261208', postedDate: '2026년12월09일' })],
  ['stale publication instant', fixture({ baseDate: '20261209', postedDate: '2026년12월09일', time: '10시00분00초' })],
  ['malformed decimal', fixture({ baseRate: '1,34.60' })],
  ['non-numeric rate', fixture({ baseRate: 'NaN' })],
  ['implausible rate', fixture({ baseRate: '100,000.00' })],
  ['unexpected conversion currency', fixture({ conversion: '0.65' })],
  ['maintenance HTML', '<html><body>서비스 점검 중입니다.</body></html>'],
]) assert.throws(() => hana.parseHanaRate(html, now), undefined, description);

(async () => {
  let calls = 0;
  fetchImpl = async (url, init) => {
    calls++;
    assert.equal(url, 'https://www.kebhana.com/cms/rate/wpfxd651_01i_01.do');
    assert.equal(init.method, 'POST');
    assert.equal(init.headers['X-Requested-With'], 'XMLHttpRequest');
    assert.match(init.headers['Content-Type'], /application\/x-www-form-urlencoded/);
    assert.equal(init.headers.Cookie, undefined);
    assert.equal(init.headers.Authorization, undefined);
    assert.equal(init.credentials, 'omit');
    assert.equal(init.cache, 'no-store');
    assert.equal(init.redirect, 'error');
    const form = new URLSearchParams(init.body);
    assert.equal(form.get('curCd'), 'USD');
    assert.equal(form.get('pbldDvCd'), '3');
    assert.equal(form.get('inqKindCd'), '1');
    assert.equal(form.get('requestTarget'), 'searchContentDiv');
    return new Response(fixture(), { headers: { 'content-type': 'text/html;charset=UTF-8' } });
  };
  assert.equal((await hana.fetchHanaRate(now)).rate, 1348.6);
  assert.equal(calls, 1);
  assert.ok(timeoutBudget > 0 && timeoutBudget <= 10000, 'Entire fetch/body request must have a bounded timeout');

  for (const response of [
    new Response('Unavailable', { status: 503 }),
    new Response('{}', { headers: { 'content-type': 'application/json' } }),
    new Response('서비스 점검 중입니다', { headers: { 'content-type': 'text/html' } }),
  ]) {
    calls = 0;
    fetchImpl = async () => { calls++; return response; };
    await assert.rejects(hana.fetchHanaRate(now));
    assert.equal(calls, 1, 'Invalid bank responses must not silently switch to another source');
  }
  calls = 0;
  fetchImpl = async () => { calls++; throw Error('network unavailable'); };
  await assert.rejects(hana.fetchHanaRate(now), /network unavailable/);
  assert.equal(calls, 1, 'Network errors must fail without extra HTTP retries');

  simulateTimeout = true;
  fetchImpl = async (_, init) => new Promise((resolve, reject) => {
    init.signal.addEventListener('abort', () => reject(init.signal.reason), { once: true });
  });
  await assert.rejects(hana.fetchHanaRate(now), error => error.name === 'TimeoutError');
  console.log('PASS: official Hana USD base column; publication metadata and overnight dates; stale/future/layout validation; authenticated-data-free single request; bounded timeout and failure propagation.');
})().catch(error => { console.error(error); process.exitCode = 1; });
