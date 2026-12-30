const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {register} = require('node:module');
const ts = require('typescript');
const {NextRequest, NextResponse} = require('next/server');

// Next's bundler resolves this package import; native Node needs the extension.
register('data:text/javascript,' + encodeURIComponent(`
  export function resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === 'next/server' ? 'next/server.js' : specifier, context);
  }
`));

function load(file, imports) {
  const module = {exports: {}};
  const source = fs.readFileSync(path.resolve(__dirname, '..', file), 'utf8');
  const code = ts.transpileModule(source, {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, esModuleInterop: true},
  }).outputText;
  new Function('require', 'module', 'exports', code)(name => {
    assert(Object.hasOwn(imports, name), `Unexpected dependency: ${name}`);
    return imports[name];
  }, module, module.exports);
  return module.exports;
}

(async () => {
  const {default: createMiddleware} = await import('next-intl/middleware');
  const routingApi = await import('next-intl/routing');
  const localeModule = load('src/i18n/routing.ts', {'next-intl/routing': routingApi});
  const maintenance = load('src/lib/maintenance.ts', {'@/lib/supabase/config': {getPublicSupabaseConfig: () => null}});
  const taxonomy = load('src/lib/store/category-taxonomy.ts', {});
  const base = 'https://www.hmtkorea.com';
  let enabled = false, admin = false, sessionCalls = 0, categoryCalls = 0;

  function makeProxy(overrides = {}) {
    const routing = {...localeModule.routing, ...overrides};
    const imports = {
      'next-intl/middleware': {__esModule: true, default: createMiddleware},
      'next/server': {NextRequest, NextResponse},
      '@/i18n/routing': {...localeModule, routing},
      '@/lib/maintenance': {...maintenance, getMaintenanceSettings: async () => ({enabled, message: '', expectedEnd: null})},
      '@/lib/supabase/middleware': {
        async updateSession(request, response = NextResponse.next()) {
          sessionCalls++;
          response.cookies.set('sb-test-auth-token', 'refreshed-test-token', {httpOnly: true});
          response.cookies.set('test-refresh-marker', 'preserved');
          return response;
        },
        async isMaintenanceAdmin(request, response) {
          response.cookies.set('test-maintenance-session', 'preserved', {httpOnly: true});
          return admin;
        },
      },
      '@/lib/supabase/service': {createPublicClient: () => ({from: () => {
        categoryCalls++;
        const query = {select() {return this;}, eq() {return this;}, async limit() {return {data: [], error: null};}};
        return query;
      }})},
      '@/data/public-category-slugs.json': require('../src/data/public-category-slugs.json'),
      '@/lib/store/category-taxonomy': taxonomy,
    };
    return {proxy: load('src/proxy.ts', imports).proxy, baseline: createMiddleware(routing)};
  }

  const {proxy, baseline} = makeProxy();
  const request = (suffix, init = {}) => new NextRequest(base + suffix, init);
  const sameHeaders = (before, after) => {
    for (const [name, value] of before.headers) assert.equal(after.headers.get(name), value, name);
  };
  const catalogPaths = [
    '/products/anua-rice-70-glow-milky-toner',
    '/products?brand=Anua(X)&q=Rice+70&page=2&tag=a&tag=b',
    '/products?category=skincare',
  ];
  const brandPaths = [
    '/brands',
    '/brands/drgroot',
    '/brands/torriden',
    '/brands/torriden?category=skincare&page=2&tag=a&tag=b',
  ];
  let permanentCases = 0, explicitCases = 0, rootCases = 0, brandCases = 0;
  for (const locale of localeModule.locales) {
    for (const suffix of catalogPaths) {
      const init = {method: permanentCases % 2 ? 'HEAD' : 'GET', headers: {cookie: `NEXT_LOCALE=${locale}`, 'accept-language': locale}};
      const before = baseline(request(suffix, init));
      const after = await proxy(request(suffix, init));
      assert.equal(before.status, 307);
      assert.equal(after.status, 308);
      assert.equal(after.headers.get('location'), base + '/en' + suffix);
      sameHeaders(before, after);
      assert.equal(after.headers.get('cache-control'), 'private, no-store');
      assert.equal((await proxy(new NextRequest(after.headers.get('location'), init))).status, 200, 'no redirect loop');
      permanentCases++;
    }
    for (const suffix of ['', '/products', '/products/anua-rice-70-glow-milky-toner?qty=50', ...brandPaths]) {
      const full = '/' + locale + suffix;
      const init = {headers: {cookie: 'NEXT_LOCALE=ko', 'accept-language': 'ko'}};
      const before = baseline(request(full, init)), after = await proxy(request(full, init));
      assert.equal(after.status, before.status);
      sameHeaders(before, after);
      assert.equal(after.headers.get('location'), before.headers.get('location'));
      explicitCases++;
    }
  }
  for (const locale of localeModule.locales) {
    for (const suffix of brandPaths) {
      for (const method of ['GET', 'HEAD']) {
        const init = {method, headers: {cookie: `NEXT_LOCALE=${locale}`, 'accept-language': locale}};
        const before = baseline(request(suffix, init));
        const after = await proxy(request(suffix, init));
        assert.equal(before.status, 307);
        assert.equal(after.status, 308, `${method} ${suffix}`);
        assert.equal(after.headers.get('location'), base + '/en' + suffix);
        sameHeaders(before, after);
        assert.equal(after.headers.get('cache-control'), 'private, no-store');
        assert.equal((await proxy(new NextRequest(after.headers.get('location'), init))).status, 200, 'brand has no redirect loop');
        brandCases++;
      }
    }
  }
  for (const locale of localeModule.locales) {
    for (const suffix of ['/', '/?utm_source=google&tag=a&tag=b', '/?next=%2Fko%2Fproducts']) {
      for (const method of ['GET', 'HEAD']) {
        const init = {method, headers: {cookie: `NEXT_LOCALE=${locale}`, 'accept-language': locale}};
        const before = baseline(request(suffix, init));
        const after = await proxy(request(suffix, init));
        const expected = new URL('/en', base);
        expected.search = new URL(base + suffix).search;
        assert.equal(before.status, 307);
        assert.equal(after.status, 308, `${method} ${suffix}`);
        assert.equal(after.headers.get('location'), expected.href);
        sameHeaders(before, after);
        assert.equal(after.headers.get('cache-control'), 'private, no-store');
        assert.equal((await proxy(new NextRequest(expected, init))).status, 200, 'root has no redirect loop');
        rootCases++;
      }
    }
  }
  assert.equal(sessionCalls, 0, 'anonymous routing does not refresh authentication');
  for (const suffix of ['/about', '/contact', '/login', '/products-archive', '/brands-archive', '/brand']) {
    const before = baseline(request(suffix)), after = await proxy(request(suffix));
    assert.equal(after.status, before.status);
    sameHeaders(before, after);
  }
  for (const method of ['POST', 'PUT', 'PATCH', 'DELETE']) {
    assert.equal((await proxy(request('/products/sample?qty=50', {method}))).status, 307);
    assert.equal((await proxy(request('/?utm_source=google', {method}))).status, 307);
    for (const suffix of ['/brands', '/brands/torriden?category=skincare&page=2']) {
      assert.equal((await proxy(request(suffix, {method}))).status, 307);
    }
  }
  for (const suffix of ['/admin', '/admin/orders', '/api/private', '/auth/callback?code=test']) {
    const before = sessionCalls;
    const response = await proxy(request(suffix));
    assert.equal(response.status, 200);
    assert.equal(sessionCalls, before + 1);
  }
  const authenticated = await proxy(request('/products/sample?qty=50', {headers: {cookie: 'sb-test-auth-token=fake; NEXT_LOCALE=ko'}}));
  assert.equal(authenticated.status, 308);
  assert.equal(authenticated.cookies.get('NEXT_LOCALE').value, 'en');
  assert.equal(authenticated.cookies.get('sb-test-auth-token').value, 'refreshed-test-token');
  assert.equal(authenticated.cookies.get('sb-test-auth-token').httpOnly, true);
  assert.equal(authenticated.cookies.get('test-refresh-marker').value, 'preserved');
  assert.equal(authenticated.headers.get('cache-control'), 'private, no-store');
  const rootMember = await proxy(request('/?utm_source=google', {headers: {cookie: 'sb-test-auth-token=fake; NEXT_LOCALE=ko'}}));
  assert.equal(rootMember.status, 308);
  assert.equal(rootMember.headers.get('location'), base + '/en?utm_source=google');
  assert.equal(rootMember.cookies.get('NEXT_LOCALE').value, 'en');
  assert.equal(rootMember.cookies.get('sb-test-auth-token').value, 'refreshed-test-token');
  assert.equal(rootMember.cookies.get('sb-test-auth-token').httpOnly, true);
  assert.equal(rootMember.cookies.get('test-refresh-marker').value, 'preserved');
  assert.equal(rootMember.headers.get('cache-control'), 'private, no-store');
  for (const suffix of ['/brands', '/brands/torriden?category=skincare&page=2']) {
    const brandMember = await proxy(request(suffix, {headers: {cookie: 'sb-test-auth-token=fake; NEXT_LOCALE=ko'}}));
    assert.equal(brandMember.status, 308);
    assert.equal(brandMember.headers.get('location'), base + '/en' + suffix);
    assert.equal(brandMember.cookies.get('NEXT_LOCALE').value, 'en');
    assert.equal(brandMember.cookies.get('sb-test-auth-token').value, 'refreshed-test-token');
    assert.equal(brandMember.cookies.get('sb-test-auth-token').httpOnly, true);
    assert.equal(brandMember.cookies.get('test-refresh-marker').value, 'preserved');
    assert.equal(brandMember.headers.get('cache-control'), 'private, no-store');
  }
  const notFound = await proxy(request('/products?category=definitely-not-a-category'));
  assert.equal(notFound.status, 404);
  assert.equal(notFound.headers.get('x-robots-tag'), 'noindex, follow');
  assert.equal(categoryCalls, 1);

  enabled = true;
  assert.equal((await proxy(request('/products/sample'))).status, 503);
  assert.equal((await proxy(request('/'))).status, 503, 'maintenance still precedes root redirect');
  assert.equal((await proxy(request('/brands/torriden'))).status, 503, 'maintenance still precedes brand redirect');
  const blockedMember = await proxy(request('/products/sample', {headers: {cookie: 'sb-test-auth-token=fake'}}));
  assert.equal(blockedMember.status, 503);
  assert.equal(blockedMember.headers.get('retry-after'), '300');
  assert.equal(blockedMember.cookies.get('test-maintenance-session').value, 'preserved');
  admin = true;
  const bypass = await proxy(request('/products/sample?qty=50', {headers: {cookie: 'sb-test-auth-token=fake'}}));
  assert.equal(bypass.status, 308);
  assert.equal(bypass.cookies.get('test-maintenance-session').value, 'preserved');
  const rootAdmin = await proxy(request('/?utm_source=google', {headers: {cookie: 'sb-test-auth-token=fake'}}));
  assert.equal(rootAdmin.status, 308);
  assert.equal(rootAdmin.headers.get('location'), base + '/en?utm_source=google');
  assert.equal(rootAdmin.cookies.get('test-maintenance-session').value, 'preserved');
  const brandAdmin = await proxy(request('/brands/drgroot?category=hair-care', {headers: {cookie: 'sb-test-auth-token=fake'}}));
  assert.equal(brandAdmin.status, 308);
  assert.equal(brandAdmin.headers.get('location'), base + '/en/brands/drgroot?category=hair-care');
  assert.equal(brandAdmin.cookies.get('test-maintenance-session').value, 'preserved');
  assert.equal((await proxy(request('/ko/products/sample', {headers: {cookie: 'sb-test-auth-token=fake'}}))).status, 200);
  assert.equal((await proxy(request('/api/admin/settings'))).status, 200);
  assert.equal((await proxy(request('/auth/callback'))).status, 200);
  assert.equal((await proxy(request('/ko/login'))).status, 200);

  enabled = false;
  const negotiated = makeProxy({localeDetection: true}).proxy;
  const localeRedirect = await negotiated(request('/products/sample', {headers: {cookie: 'NEXT_LOCALE=ko', 'accept-language': 'ko'}}));
  assert.equal(localeRedirect.status, 307, 'future language negotiation must remain temporary');
  assert.equal(localeRedirect.headers.get('location'), base + '/ko/products/sample');
  const negotiatedHome = await negotiated(request('/?utm_source=google', {headers: {cookie: 'NEXT_LOCALE=ko', 'accept-language': 'ko'}}));
  assert.equal(negotiatedHome.status, 307, 'future homepage language negotiation must remain temporary');
  assert.equal(negotiatedHome.headers.get('location'), base + '/ko?utm_source=google');
  for (const suffix of ['/brands', '/brands/torriden?category=skincare&page=2']) {
    const negotiatedBrand = await negotiated(request(suffix, {headers: {cookie: 'NEXT_LOCALE=ko', 'accept-language': 'ko'}}));
    assert.equal(negotiatedBrand.status, 307, 'future brand language negotiation must remain temporary');
    assert.equal(negotiatedBrand.headers.get('location'), base + '/ko' + suffix);
  }
  console.log(`PASS ${permanentCases} permanent legacy catalog cases; ${brandCases} permanent brand cases; ${rootCases} permanent root cases; ${explicitCases} explicit-locale cases; query preservation, no loops, cookies, auth refresh, maintenance, private routes, category 404s and negotiated-locale fallback.`);
})().catch(error => {console.error(error); process.exitCode = 1;});
