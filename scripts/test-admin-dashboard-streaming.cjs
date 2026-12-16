const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const ts = require('typescript');
const React = require('react');

const pagePath = path.join(__dirname, '../src/app/(admin)/admin/page.tsx');
const compiled = ts.transpileModule(fs.readFileSync(pagePath, 'utf8'), {
  fileName: 'page.tsx',
  compilerOptions: {
    module: ts.ModuleKind.CommonJS,
    target: ts.ScriptTarget.ES2022,
    jsx: ts.JsxEmit.ReactJSX,
    esModuleInterop: true,
  },
}).outputText;

function deferred() {
  let resolve, reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

async function resolvesWithoutOtherSections(promise, description) {
  let timeout;
  try {
    return await Promise.race([
      promise,
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error(description)), 500);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
}

const nextTurn = () => new Promise(resolve => setImmediate(resolve));
const adminSession = {
  configured: true,
  user: { id: 'test-admin', email: 'admin@example.test' },
  profile: { id: 'test-admin', role: 'admin' },
  profileError: null,
};

function loadPage(session = Promise.resolve(adminSession)) {
  const calls = { orders: 0, visits: 0, rate: 0 };
  const gates = { orders: deferred(), visits: deferred(), rate: deferred() };
  function AdminStatCard() {}
  function ExchangeRatePanel() {}
  function VisitTrendChart() {}
  function Link() {}
  const imports = {
    react: React,
    'react/jsx-runtime': require('react/jsx-runtime'),
    'next/link': { __esModule: true, default: Link },
    '@/lib/auth/member-access': {
      canManageMembers: profile => profile?.role === 'admin' || profile?.staff_scope === 'members',
    },
    '@/lib/supabase/auth-helpers': { getSessionProfile: () => session },
    '@/lib/store/storefront-href': { storefrontHref: (suffix = '') => '/en' + suffix },
    '@/lib/admin/orders': {
      getAdminOrderStats: () => { calls.orders++; return gates.orders.promise; },
    },
    '@/lib/admin/visits': {
      getStorefrontVisitStats: () => { calls.visits++; return gates.visits.promise; },
    },
    '@/lib/exchange-rate': {
      readExchangeRate: () => { calls.rate++; return gates.rate.promise; },
    },
    '@/components/admin/stat-card': { AdminStatCard },
    '@/components/admin/exchange-rate-panel': { ExchangeRatePanel },
    '@/components/admin/visit-trend-chart': { VisitTrendChart },
  };
  const mod = { exports: {} };
  vm.runInNewContext(compiled, {
    module: mod,
    exports: mod.exports,
    require(name) {
      assert.ok(Object.hasOwn(imports, name), `Unexpected page dependency: ${name}`);
      return imports[name];
    },
  }, { filename: pagePath });
  return {
    page: mod.exports.default,
    calls,
    gates,
    components: { AdminStatCard, ExchangeRatePanel, VisitTrendChart, Link },
  };
}

function nodes(tree, predicate) {
  const found = [];
  function walk(value) {
    if (Array.isArray(value)) return value.forEach(walk);
    if (!value || typeof value !== 'object' || !('props' in value)) return;
    if (predicate(value)) found.push(value);
    walk(value.props.children);
  }
  walk(tree);
  return found;
}

function text(tree) {
  if (Array.isArray(tree)) return tree.map(text).join(' ');
  if (typeof tree === 'string' || typeof tree === 'number') return String(tree);
  return tree?.props ? text(tree.props.children) : '';
}

function boundaries(tree) {
  return nodes(tree, node => node.type === React.Suspense);
}

function sectionsByLabel(tree) {
  return new Map(boundaries(tree).map(boundary => [boundary.props.fallback.props.label, boundary]));
}

function startSection(boundary) {
  const child = boundary.props.children;
  assert.equal(typeof child.type, 'function', 'Suspense must wrap an async section component');
  const output = child.type(child.props);
  assert.ok(output && typeof output.then === 'function', 'Section must await its data provider');
  return output;
}

async function testAuthenticatedStreaming() {
  const auth = deferred();
  const h = loadPage(auth.promise);
  let rootSettled = false;
  const root = h.page().then(tree => { rootSettled = true; return tree; });
  await nextTurn();
  assert.equal(rootSettled, false, 'Root must await the access check');
  assert.deepEqual(h.calls, { orders: 0, visits: 0, rate: 0 });

  auth.resolve(adminSession);
  const tree = await resolvesWithoutOtherSections(root, 'Dashboard root waited for section data instead of returning its shell');
  assert.match(text(tree), /관리자 대시보드/);
  assert.match(text(tree), /회원/);
  assert.deepEqual(h.calls, { orders: 0, visits: 0, rate: 0 }, 'Root must not start data reads outside its Suspense children');
  const sections = sectionsByLabel(tree);
  assert.equal(sections.size, 3, 'Rate, orders and visits must have separate Suspense boundaries');
  assert.deepEqual([...sections.keys()].sort(), ['상품 적용 환율', '방문 통계', '주문 현황'].sort());
  for (const [label, boundary] of sections) {
    const fallback = boundary.props.fallback;
    const rendered = fallback.type(fallback.props);
    assert.equal(rendered.props['aria-busy'], 'true');
    assert.match(rendered.props['aria-label'], new RegExp(label));
    assert.equal(nodes(rendered, node => node.props.role === 'status').length, 1);
    assert.match(text(rendered), new RegExp(label));
  }

  const completed = new Set();
  const rate = startSection(sections.get('상품 적용 환율')).then(result => { completed.add('rate'); return result; });
  assert.deepEqual(h.calls, { orders: 0, visits: 0, rate: 1 });
  const orders = startSection(sections.get('주문 현황')).then(result => { completed.add('orders'); return result; });
  assert.deepEqual(h.calls, { orders: 1, visits: 0, rate: 1 });
  const visits = startSection(sections.get('방문 통계')).then(result => { completed.add('visits'); return result; });
  assert.deepEqual(h.calls, { orders: 1, visits: 1, rate: 1 });
  await nextTurn();
  assert.equal(completed.size, 0, 'Each section must remain pending while its own provider is pending');

  h.gates.orders.resolve({ total: 78, quotes: 76, paid: 2, pending: 0 });
  const orderTree = await resolvesWithoutOtherSections(orders, 'Order cards waited for unrelated visits/rate data');
  assert.deepEqual([...completed], ['orders']);
  const orderCards = nodes(orderTree, node => node.type === h.components.AdminStatCard);
  assert.deepEqual(orderCards.map(node => [node.props.label, node.props.value]), [
    ['전체 주문', '78'], ['견적 요청', '76'], ['결제 완료', '2'],
  ]);

  const visitData = {
    available: true,
    todayVisitors: 12,
    todayViews: 24,
    yesterdayVisitors: 9,
    last24Hours: [{ key: '2026-12-16T12', visitors: 2, views: 3 }],
    last7DaysChart: [{ key: '2026-12-16', visitors: 12, views: 24 }],
    last30DaysChart: [{ key: '2026-12-16', visitors: 12, views: 24 }],
    totals: { '24h': { visitors: 14, views: 30 }, '7d': { visitors: 20, views: 50 }, '30d': { visitors: 25, views: 70 } },
  };
  h.gates.visits.resolve(visitData);
  const visitTree = await resolvesWithoutOtherSections(visits, 'Visitor section waited for the unresolved exchange-rate provider');
  assert.deepEqual([...completed], ['orders', 'visits']);
  const visitCards = nodes(visitTree, node => node.type === h.components.AdminStatCard);
  assert.deepEqual(visitCards.map(node => [node.props.label, node.props.value]), [
    ['오늘 방문자', '12'], ['오늘 페이지뷰', '24'], ['어제 방문자', '9'],
  ]);
  const charts = nodes(visitTree, node => node.type === h.components.VisitTrendChart);
  assert.equal(charts.length, 1);
  assert.equal(charts[0].props.last24Hours, visitData.last24Hours);
  assert.equal(charts[0].props.last7Days, visitData.last7DaysChart);
  assert.equal(charts[0].props.last30Days, visitData.last30DaysChart);
  assert.equal(charts[0].props.totals, visitData.totals);

  const rateData = { appliedRate: 1350, marketRate: 1340, rateDate: '2026-12-16' };
  h.gates.rate.resolve(rateData);
  const rateTree = await resolvesWithoutOtherSections(rate, 'Exchange-rate section did not complete after its provider resolved');
  assert.equal(rateTree.type, h.components.ExchangeRatePanel);
  assert.equal(rateTree.props.initial, rateData);
  assert.deepEqual([...completed], ['orders', 'visits', 'rate']);
}

async function testUnauthorizedDoesNotReadStats() {
  const cases = [
    { ...adminSession, user: null, profile: null },
    { ...adminSession, profile: { role: 'customer' } },
    { ...adminSession, profile: null, profileError: 'profile unavailable' },
  ];
  for (const session of cases) {
    const h = loadPage(Promise.resolve(session));
    const tree = await resolvesWithoutOtherSections(h.page(), 'Unauthorized dashboard waited for a data provider');
    assert.equal(boundaries(tree).length, 0, 'Unauthorized response must not mount async data sections');
    assert.deepEqual(h.calls, { orders: 0, visits: 0, rate: 0 });
    assert.match(text(tree), /로그인하세요|관리자\(admin\)가 아닙니다|프로필을 불러오지 못했습니다/);
  }
}

async function testRateFailureIsIsolated() {
  const h = loadPage();
  const tree = await resolvesWithoutOtherSections(h.page(), 'Authenticated shell blocked on rate failure fixture');
  const rate = startSection(sectionsByLabel(tree).get('상품 적용 환율'));
  h.gates.rate.reject(new Error('Storage temporarily unavailable'));
  const panel = await resolvesWithoutOtherSections(rate, 'Rate storage failure prevented its panel from rendering');
  assert.equal(panel.type, h.components.ExchangeRatePanel);
  assert.equal(panel.props.initial, null);
  assert.deepEqual(h.calls, { orders: 0, visits: 0, rate: 1 });
}

(async () => {
  await testAuthenticatedStreaming();
  await testUnauthorizedDoesNotReadStats();
  await testRateFailureIsIsolated();
  console.log('PASS: access-gated dashboard shell; three independent Suspense sections; delayed provider isolation; unauthorized reads blocked; rate failure contained.');
})().catch(error => { console.error(error); process.exitCode = 1; });
