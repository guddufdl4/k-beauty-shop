/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS test runner loads actual TS modules with transpileModule. */
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createTranslator } = require("use-intl/core");

let currentLocale = "en";
let databaseCalls = 0;
let footerRenders = 0;
const messages = new Map();

function translator(options) {
  const language = typeof options === "string" ? currentLocale : options.locale;
  const namespace = typeof options === "string" ? options : options.namespace;
  if (!messages.has(language)) {
    messages.set(language, JSON.parse(fs.readFileSync(`messages/${language}.json`, "utf8")));
  }
  return createTranslator({
    locale: language,
    namespace,
    messages: messages.get(language),
    onError: (error) => { throw error; },
  });
}

function LocalLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"), "The footer's company resource stays local");
  return React.createElement("a", {
    ...props,
    href: `/${currentLocale}${href === "/" ? "" : href}`,
  }, children);
}

function noDatabase() {
  databaseCalls++;
  throw new Error("Company identity and public projection must not fetch data");
}

// Load real TS functions and the complete real footer. Only request context,
// cache/database boundaries and the existing view-mode client control are replaced.
function createLoader() {
  const cache = new Map();
  const overrides = {
    "next-intl/server": {
      getLocale: async () => currentLocale,
      getTranslations: async (options) => translator(options),
    },
    "@/i18n/navigation": { Link: LocalLink },
    "next/cache": { unstable_cache: (callback) => callback },
    "@/lib/supabase/service": {
      createPublicClient: noDatabase,
      createServiceClient: noDatabase,
    },
    "@/lib/supabase/config": { describeServiceClientMisconfiguration: noDatabase },
  };
  function load(candidate) {
    const absolute = path.resolve(candidate);
    const file = [absolute, `${absolute}.ts`, `${absolute}.tsx`, `${absolute}.json`]
      .find((name) => fs.existsSync(name) && fs.statSync(name).isFile());
    assert(file, candidate);
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
    if (file === path.resolve("src/components/store/view-mode.tsx")) {
      return { ViewModeToggle: () => null };
    }
    if (cache.has(file)) return cache.get(file).exports;
    const mod = { exports: {} };
    cache.set(file, mod);
    const nativeRequire = createRequire(file);
    const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: {
        module: ts.ModuleKind.CommonJS,
        target: ts.ScriptTarget.ES2022,
        jsx: ts.JsxEmit.ReactJSX,
        esModuleInterop: true,
      },
    }).outputText;
    const request = (name) => {
      if (Object.hasOwn(overrides, name)) return overrides[name];
      assert(!/^(?:server-only|next\/headers)$/.test(name), `Unexpected server request: ${name}`);
      assert(!name.startsWith("@/lib/supabase/"), `Unexpected database module: ${name}`);
      if (name.startsWith("@/")) return load(`src/${name.slice(2)}`);
      if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
      return nativeRequire(name);
    };
    new Function("require", "module", "exports", compiled)(request, mod, mod.exports);
    return mod.exports;
  }
  return load;
}

function plain(html) {
  return html.replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'")
    .replace(/\s+/g, " ").trim();
}

function assertNoInventedClaims(value) {
  const encoded = JSON.stringify(value);
  assert(!/"(?:vatID|aggregateRating|review|reviews|offers|price|award)"\s*:/.test(encoded));
  assert(!/"@type"\s*:\s*"(?:Product|Review|AggregateRating|Offer)"/.test(encoded));
  assert(!/official distributor|authori[sz]ed distributor|quality-certified/i.test(encoded));
}

async function main() {
  const originalSite = process.env.NEXT_PUBLIC_SITE_URL;
  const originalApp = process.env.NEXT_PUBLIC_APP_URL;
  try {
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.hmtkorea.com";
    delete process.env.NEXT_PUBLIC_APP_URL;
    const load = createLoader();
    const { locales } = load("src/i18n/routing.ts");
    const { VERIFIED_COMPANY_IDENTITY: identity } = load("src/lib/store/company-verification.ts");
    const { organizationJsonLd } = load("src/lib/seo/json-ld.ts");
    const { JsonLd } = load("src/components/store/json-ld.tsx");
    const { StoreFooter } = load("src/components/store/footer.tsx");
    const { DEFAULT_SITE_SETTINGS, getPublicSiteContact } = load("src/lib/site-settings.ts");
    const description = "Korean cosmetics wholesale company identity test";
    const companyDirectory = "https://bizno.net/article/1288658314";
    assert.equal(identity.sources.companyDirectory, companyDirectory);
    assert.equal(identity.legalNameKo, "주식회사 한미통상");
    assert.equal(identity.businessRegistration, "128-86-58314");
    assert.equal(identity.countryCode, "KR");

    const rawSettings = {
      ...DEFAULT_SITE_SETTINGS,
      store_name: "HMT Korea",
      contact_email: "PRIVATE-CONTACT@example.invalid",
      public_email: "UNAPPROVED-PUBLIC@example.invalid",
      public_phone: "PRIVATE-PHONE-99123",
      public_whatsapp: "PRIVATE-WHATSAPP-88421",
      company_address: " 141-9, Gobong-ro 658beon-gil, Goyang-si, Republic of Korea ",
      company_registration: null,
      instagram_url: "https://www.instagram.com/hmt-public-fixture/",
      facebook_url: "https://www.facebook.com/hmt-public-fixture/",
    };
    const contact = getPublicSiteContact(rawSettings);
    assert.equal(contact.public_email, "hanmi@hanmitrd.com");
    assert.equal(contact.public_phone, null);
    assert.equal(contact.public_whatsapp, null);
    assert(!("contact_email" in contact));

    async function renderFooter(language, candidate) {
      currentLocale = language;
      footerRenders++;
      return renderToStaticMarkup(await StoreFooter(candidate));
    }

    const brands = ["HMT Korea", "HMTKOREA", " hmt \t korea "];
    const numbers = [null, "", "  ", "1288658314", "128-86-58314", "128 86 58314"];
    for (const language of ["en", "ko"]) {
      for (const brand of brands) {
        for (const registration of numbers) {
          const candidate = { ...contact, store_name: brand, company_registration: registration };
          const organization = organizationJsonLd(candidate, description, language);
          assert.equal(organization["@type"], "Organization");
          assert.equal(organization.legalName, identity.legalNameKo);
          assert.equal(organization.taxID, identity.businessRegistration);
          assert.equal(organization.address.addressCountry, "KR");
          assert.equal(organization.address.streetAddress, contact.company_address);
          assert.deepEqual(organization.alternateName, ["HMT KOREA", identity.legalNameEn]);
          assert.deepEqual(organization.sameAs, [contact.instagram_url, contact.facebook_url, companyDirectory]);
          for (const source of [identity.sources.officialAwardNotice, identity.sources.officialAwardList, identity.sources.awardArticle, identity.sources.companyProfile]) {
            assert(!organization.sameAs.includes(source), "Awards and reporting are not company identity profiles");
          }
          assertNoInventedClaims(organization);
          const html = await renderFooter(language, candidate);
          const text = plain(html);
          assert(text.includes(identity.legalNameEn));
          assert(text.includes(identity.legalNameKo));
          assert(text.includes(identity.businessRegistration));
          assert(html.includes(`href="/${language}/about#company-verification"`));
          assert(text.includes(language === "en" ? "Operated by" : "운영사"));
          assertNoInventedClaims(text);
        }
      }
    }

    // The same contact's public company information and schema remain aligned.
    const minimal = { ...contact, company_address: null, instagram_url: null, facebook_url: null };
    const minimalOrganization = organizationJsonLd(minimal, description, "en");
    assert.deepEqual(minimalOrganization.address, { "@type": "PostalAddress", addressCountry: "KR" });
    assert.deepEqual(minimalOrganization.sameAs, [companyDirectory]);
    const duplicateSource = organizationJsonLd({ ...minimal, instagram_url: companyDirectory, facebook_url: companyDirectory }, description, "en");
    assert.deepEqual(duplicateSource.sameAs, [companyDirectory]);

    for (const storeName of [null, "", "  ", "HMT"]) {
      const projected = getPublicSiteContact({ ...rawSettings, store_name: storeName });
      assert.equal(projected.store_name, "HMT Korea");
      assert.equal(organizationJsonLd(projected, description, "en").taxID, identity.businessRegistration);
    }

    // Other locales and callers which omit the new locale argument keep legacy identity semantics.
    for (const language of [...locales.filter((value) => !["en", "ko"].includes(value)), "unknown", "EN", "en-US", undefined]) {
      const legacy = organizationJsonLd(contact, description, language);
      assert.equal(legacy.legalName, undefined);
      assert.equal(legacy.taxID, undefined);
      assert.equal(legacy.alternateName, "HMT KOREA");
      assert.deepEqual(legacy.sameAs, [contact.instagram_url, contact.facebook_url]);
      assert.equal(legacy.address.streetAddress, contact.company_address);
      assert.equal(legacy.address.addressCountry, "KR");
      if (language && locales.includes(language)) {
        const rawNumber = "1288658314";
        const html = await renderFooter(language, { ...contact, company_registration: rawNumber });
        assert(!html.includes(identity.legalNameKo));
        assert(!html.includes(identity.legalNameEn));
        assert(!html.includes("#company-verification"));
        assert(plain(html).includes(rawNumber), `${language}: configured registration remains unchanged`);
      }
    }

    const conflicts = [
      { ...contact, company_registration: "111-22-33333" },
      { ...contact, company_registration: "128-86-58315" },
      { ...contact, company_registration: "12886583140" },
      { ...contact, company_registration: "unknown" },
      { ...contact, store_name: "" },
      { ...contact, store_name: "Another Shop" },
      { ...contact, store_name: "Another Shop", company_registration: identity.businessRegistration },
    ];
    for (const language of ["en", "ko"]) {
      for (const candidate of conflicts) {
        const organization = organizationJsonLd(candidate, description, language);
        assert.equal(organization.legalName, undefined);
        assert.equal(organization.taxID, undefined);
        assert(!organization.sameAs.includes(companyDirectory));
        const html = await renderFooter(language, candidate);
        assert(!html.includes(identity.legalNameKo));
        assert(!html.includes(identity.legalNameEn));
        assert(!html.includes("#company-verification"));
        if (candidate.company_registration) {
          assert(plain(html).includes(candidate.company_registration), "Conflicting values are preserved, not silently overwritten");
        }
      }
    }

    for (const origin of ["https://other-shop.example", "https://www.hmtkorea.com.example", "https://www.hmtkorea.com@other-shop.example"]) {
      process.env.NEXT_PUBLIC_SITE_URL = origin;
      const organization = organizationJsonLd(contact, description, "en");
      assert.equal(organization.legalName, undefined);
      assert.equal(organization.taxID, undefined);
      assert(!organization.sameAs.includes(companyDirectory));
      const html = await renderFooter("en", contact);
      assert(!html.includes(identity.legalNameKo));
      assert(!html.includes(identity.legalNameEn));
      assert(!html.includes("#company-verification"));
    }
    process.env.NEXT_PUBLIC_SITE_URL = "https://www.hmtkorea.com";

    const publicSchema = organizationJsonLd(contact, description, "en");
    const publicFooter = await renderFooter("en", contact);
    const serialized = JsonLd({ data: publicSchema }).props.dangerouslySetInnerHTML.__html;
    assert.deepEqual(JSON.parse(serialized), publicSchema);
    assert(publicFooter.includes("hanmi@hanmitrd.com"));
    for (const privateValue of [rawSettings.contact_email, rawSettings.public_email, rawSettings.public_phone, rawSettings.public_whatsapp]) {
      assert(!serialized.includes(privateValue));
      assert(!publicFooter.includes(privateValue));
    }
    assert.equal(publicSchema.email, "hanmi@hanmitrd.com");
    assert.equal(publicSchema.telephone, undefined);
    assert.equal(databaseCalls, 0);

    // Check the actual layout call site, rather than a test wrapper calling the new API.
    const layoutPath = "src/app/[locale]/(storefront)/layout.tsx";
    const layout = ts.createSourceFile(layoutPath, fs.readFileSync(layoutPath, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const calls = [];
    const projections = [];
    const footerSpreads = [];
    function visit(node) {
      if (ts.isCallExpression(node) && node.expression.getText(layout) === "organizationJsonLd") {
        calls.push(node.arguments.map((argument) => argument.getText(layout)));
      }
      if (ts.isCallExpression(node) && node.expression.getText(layout) === "getPublicSiteContact") {
        projections.push(node.arguments.map((argument) => argument.getText(layout)));
      }
      if (ts.isJsxSelfClosingElement(node) && node.tagName.getText(layout) === "StoreFooter") {
        footerSpreads.push(node.attributes.properties.filter(ts.isJsxSpreadAttribute).map((attribute) => attribute.expression.getText(layout)));
      }
      ts.forEachChild(node, visit);
    }
    visit(layout);
    assert.deepEqual(calls, [["publicContact", "description", "locale"]]);
    assert.deepEqual(projections, [["settings"]]);
    assert.deepEqual(footerSpreads, [["publicContact"]]);
    console.log(JSON.stringify({ status: "PASS", reviewedLocales: 2, legacyLocales: 13, footerRenders, validIdentityCases: brands.length * numbers.length * 2, conflictingCases: conflicts.length * 2, nonHmtOrigins: 3, databaseCalls }));
  } finally {
    if (originalSite === undefined) delete process.env.NEXT_PUBLIC_SITE_URL;
    else process.env.NEXT_PUBLIC_SITE_URL = originalSite;
    if (originalApp === undefined) delete process.env.NEXT_PUBLIC_APP_URL;
    else process.env.NEXT_PUBLIC_APP_URL = originalApp;
  }
}

main().catch((error) => { console.error(error); process.exitCode = 1; });
