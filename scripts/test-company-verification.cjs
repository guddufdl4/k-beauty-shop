const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createTranslator } = require("use-intl/core");

let locale = "en";
let settingsReads = 0;
let contact = {
  store_name: "HMT Korea",
  company_registration: null,
  company_address: "141-9, Gobong-ro 658beon-gil, Goyang-si, Republic of Korea",
  public_email: "hanmi@hanmitrd.com",
};
const privateMarkers = ["PRIVATE-CONTACT-INBOX", "PRIVATE-PHONE-9911", "BANK-DETAILS-SECRET", "PRIVATE-BUSINESS-DOCUMENT"];
const messageCache = new Map();
function translations(options) {
  const language = typeof options === "string" ? locale : options.locale ?? locale;
  const namespace = typeof options === "string" ? options : options.namespace;
  if (!messageCache.has(language)) {
    messageCache.set(language, JSON.parse(fs.readFileSync(`messages/${language}.json`, "utf8")));
  }
  return createTranslator({ locale: language, messages: messageCache.get(language), namespace, onError: error => { throw error; } });
}
function LocalLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"));
  return React.createElement("a", { ...props, href: `/${locale}${href === "/" ? "" : href}` }, children);
}
function FakeImage({ src, alt, width, height, className }) {
  return React.createElement("img", { src, alt, width, height, className });
}
function createLoader() {
  const modules = new Map();
  const overrides = {
    "next/image": { __esModule: true, default: FakeImage },
    "@/i18n/navigation": { Link: LocalLink },
    "next-intl/server": { getLocale: async () => locale, getTranslations: async options => translations(options) },
    "@/lib/site-settings": {
      getSiteSettings: async () => { settingsReads++; return { contact_email: privateMarkers[0] }; },
      getPublicSiteContact: () => ({ ...contact }),
    },
  };
  function load(candidate) {
    const absolute = path.resolve(candidate);
    const file = [absolute, `${absolute}.ts`, `${absolute}.tsx`, `${absolute}.json`]
      .find(name => fs.existsSync(name) && fs.statSync(name).isFile());
    assert(file, candidate);
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
    if (modules.has(file)) return modules.get(file).exports;
    const mod = { exports: {} };
    modules.set(file, mod);
    const nativeRequire = createRequire(file);
    const source = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    const request = name => {
      if (Object.hasOwn(overrides, name)) return overrides[name];
      assert(!/supabase|next\/(?:headers|cache)|server-only/.test(name), `Unexpected new data read: ${name}`);
      if (name.startsWith("@/")) return load(`src/${name.slice(2)}`);
      if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
      return nativeRequire(name);
    };
    new Function("require", "module", "exports", source)(request, mod, mod.exports);
    return mod.exports;
  }
  return load;
}
const textOf = html => html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/\s+/g, " ").trim();
const linksOf = html => [...html.matchAll(/<a\b([^>]*)>([\s\S]*?)<\/a>/g)].map(match => ({ attributes: match[1], href: match[1].match(/href="([^"]*)"/)?.[1].replace(/&amp;/g, "&"), text: textOf(match[2]) }));

async function main() {
  const load = createLoader();
  const data = load("src/lib/store/company-verification.ts");
  const { VERIFIED_COMPANY_IDENTITY: identity, isVerifiedCompanyContact: identifies, getCompanyVerificationCopy: copy } = data;
  const { CompanyVerification } = load("src/components/store/company-verification.tsx");
  const about = load("src/app/[locale]/(storefront)/about/page.tsx");
  const shell = load("src/components/store/support-page-shell.tsx");
  const { locales } = load("src/i18n/routing.ts");

  assert.equal(identity.legalNameKo, "주식회사 한미통상");
  assert.equal(identity.legalNameEn, "HANMI TRADING COMPANY");
  assert.equal(identity.businessRegistration, "128-86-58314");
  assert.equal(identity.award.certificatePath, "/company/export-award-public.webp");
  assert.equal(identity.award.year, 2025);
  assert.equal(identity.award.amountUsd, 3000000);
  assert(fs.existsSync(`public${identity.award.certificatePath}`));

  const guardCases = [
    ["HMT Korea", null, true], [" HMT KOREA ", "", true], ["hmtkorea", "1288658314", true],
    ["HMT Korea", "128-86-58314", true], ["HMT Korea", " 128-86-58314 ", true],
    ["Another Store", null, false], ["HMT", null, false], ["", null, false],
    ["HMT Korea", "999-99-99999", false], ["HMT Korea", "not a registration number", false],
  ];
  for (const [store_name, company_registration, expected] of guardCases) {
    assert.equal(identifies({ store_name, company_registration }), expected);
  }

  for (const language of locales) {
    locale = language;
    const readsBefore = settingsReads;
    const panel = renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact }));
    const reviewed = locale === "en" || locale === "ko";
    assert.equal(Boolean(panel), reviewed, locale);
    assert.equal(Boolean(copy(locale)), reviewed, locale);
    if (reviewed) {
      const body = textOf(panel);
      assert(panel.includes('id="company-verification"'));
      assert(!/<h1\b/.test(panel));
      for (const value of [identity.legalNameKo, identity.legalNameEn, identity.businessRegistration, contact.company_address, contact.public_email]) assert(body.includes(value), value);
      const external = linksOf(panel).filter(link => link.href.startsWith("https://"));
      assert.deepEqual(external.map(link => link.href), [identity.sources.officialAwardList, identity.sources.awardArticle, identity.sources.companyDirectory]);
      for (const link of external) {
        assert.match(link.attributes, /target="_blank"/);
        assert.match(link.attributes, /rel="noopener noreferrer"/);
        assert(!link.href.includes(`/${locale}/https`));
      }
      const profile = linksOf(panel).find(link => link.href === "/company/hmt-company-profile-en.pdf");
      assert(profile);
      assert.match(profile.attributes, /download="hmt-company-profile-en\.pdf"/);
      assert(linksOf(panel).some(link => link.href === "#export-award"));
      assert(body.includes("2025"));
      assert(body.includes("1037"));
      assert(body.includes("261"));
      assert(!/\b(?:authorized distributor|official supplier|ISO|GMP|FDA|certified cosmetics|customer rating)\b/i.test(body));
      assert(!/<img\b|application\/ld\+json/.test(panel), "No added artwork or competing schema");
    }
    assert.equal(settingsReads, readsBefore, "The verification panel adds no data reads");

    const page = await about.default();
    assert.equal(page.type, shell.SupportPageShell);
    const html = renderToStaticMarkup(await page.type(page.props));
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1, locale);
    assert.equal(html.includes('id="company-verification"'), reviewed, locale);
    if (reviewed) {
      assert(html.includes(panel), `${locale}: actual about SSR includes complete verification panel`);
      assert(html.includes('id="export-award"'), "Certificate details target exists");
    } else {
      assert(!html.includes(identity.businessRegistration), `${locale}: no unreviewed identity copy`);
    }
    for (const marker of privateMarkers) assert(!html.includes(marker));
    assert.equal(settingsReads, readsBefore + 1, "About keeps its one existing settings read");
    const metadata = await about.generateMetadata();
    assert.equal(metadata.alternates.canonical, `https://www.hmtkorea.com/${locale}/about`);
  }

  locale = "en";
  for (const conflicting of [{ ...contact, store_name: "Other Store" }, { ...contact, company_registration: "9999999999" }]) {
    assert.equal(renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact: conflicting })), "");
  }
  const missingContact = renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact: { ...contact, public_email: null, company_address: null } }));
  assert(missingContact.includes(identity.businessRegistration));
  assert(!missingContact.includes("mailto:"));
  const extraPrivate = renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact: { ...contact, contact_email: privateMarkers[0], public_phone: privateMarkers[1], bank_details: privateMarkers[2], business_document: privateMarkers[3] } }));
  for (const marker of privateMarkers) assert(!extraPrivate.includes(marker));
  const malicious = renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact: { ...contact, company_address: '<img src=x onerror="alert(1)">' } }));
  assert(malicious.includes("&lt;img"));
  assert(!malicious.includes("<img"));
  const previousSiteUrl = process.env.NEXT_PUBLIC_SITE_URL;
  try {
    process.env.NEXT_PUBLIC_SITE_URL = "https://unrelated.example";
    assert.equal(renderToStaticMarkup(React.createElement(CompanyVerification, { locale, contact })), "", "Unrelated configured origins receive no company identity panel");
  } finally {
    if (previousSiteUrl === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = previousSiteUrl;
  }
  console.log(JSON.stringify({ status: "PASS", guardCases: guardCases.length, aboutLocales: locales.length, reviewedPanels: 2, externalReferencesPerPanel: 3, newDataReads: 0 }));
}
main().catch(error => { console.error(error); process.exitCode = 1; });
