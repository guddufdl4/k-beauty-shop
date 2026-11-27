const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

function load(file, mocks = {}) {
  const filename = path.resolve(file);
  const module = {exports: {}};
  const code = ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
    compilerOptions: {module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022},
  }).outputText;
  vm.runInNewContext(code, {
    module, exports: module.exports, FormData, console,
    require(name) {
      if (Object.hasOwn(mocks, name)) return mocks[name];
      if (name.startsWith('.')) return load(path.resolve(path.dirname(filename), `${name}.ts`));
      return require(name);
    },
  }, {filename});
  return module.exports;
}
const signup = load('src/lib/auth/signup-fields.ts');
let session, writes, refreshed, result;
const account = load('src/app/actions/account.ts', {
  'next/cache': {revalidatePath: (...args) => refreshed.push(args)},
  'next-intl/server': {getTranslations: async () => key => key},
  '@/i18n/navigation': {},
  '@/lib/supabase/server': {createClient: async () => ({from(table) {
    assert.equal(table, 'profiles');
    return {update(payload) {
      return {eq(column, id) {
        writes.push({payload, column, id});
        return {select: async columns => {
          assert.equal(columns, 'id');
          return result;
        }};
      }};
    }};
  }})},
  '@/lib/supabase/service': {},
  '@/lib/supabase/auth-helpers': {getSessionProfile: async () => session},
  '@/lib/auth/signup-fields': signup,
  '@/lib/maintenance-server': {maintenanceActionError: async () => null},
  '@/lib/site-url': {resolveAuthEmailBaseUrl: () => 'https://www.hmtkorea.com'},
});
function reset(role = 'wholesale') {
  session = {user: {id: 'current-user', email: 'buyer@example.com'}, profile: {role}};
  writes = []; refreshed = []; result = {data: [{id: 'current-user'}], error: null};
}
function form(country = 'RU') {
  const input = new FormData();
  for (const [key, value] of Object.entries({
    full_name: 'Example Buyer', company_name: 'Example Trading', country_code: country,
    phone_country: 'KR', phone_number: '+821012345678',
    id: 'other-user', role: 'admin', account_type: 'personal', business_number: 'overwrite',
  })) input.set(key, value);
  return input;
}
(async () => {
  for (const role of ['wholesale', 'customer', 'admin']) {
    reset(role);
    const saved = await account.saveAccount({}, form());
    assert.equal(saved.success, 'saved');
    assert.equal(writes.length, 1);
    assert.equal(writes[0].id, 'current-user');
    assert.equal(writes[0].column, 'id');
    assert.deepEqual(Object.keys(writes[0].payload).sort(), ['company_name','country_code','full_name','phone']);
    assert.equal(writes[0].payload.country_code, 'RU');
    assert.equal(writes[0].payload.phone, '+821012345678');
    assert.equal(session.profile.role, role);
    assert.equal(refreshed.length, 1);
  }
  console.log('PASS country changes for existing accounts; own profile only; business number and role untouched');
  reset();
  assert.equal((await account.saveAccount({}, form('invalid'))).error, 'countryRequired');
  assert.equal(writes.length, 0);
  reset();
  const invalidPhone = form(); invalidPhone.set('phone_number', '123');
  assert.equal((await account.saveAccount({}, invalidPhone)).error, 'phoneInvalid');
  assert.equal(writes.length, 0);
  reset(); session = {user: null};
  assert.equal((await account.saveAccount({}, form())).error, 'loginRequired');
  assert.equal(writes.length, 0);
  console.log('PASS invalid country, invalid phone and unauthenticated requests blocked');
  for (const response of [{data: [], error: null}, {data: null, error: {message:'blocked'}}]) {
    reset(); result = response;
    assert.equal((await account.saveAccount({}, form())).error, 'failed');
    assert.equal(refreshed.length, 0);
  }
  console.log('PASS failed/zero-row updates never report success');
})().catch(error => { console.error(error); process.exitCode = 1; });
