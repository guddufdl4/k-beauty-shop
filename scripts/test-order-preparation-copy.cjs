const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function createLoader(overrides = {}) {
  const cache = new Map();
  function load(candidate) {
    const absolute = path.resolve(candidate);
    const file = [absolute, `${absolute}.ts`, `${absolute}.tsx`, `${absolute}.json`]
      .find((entry) => fs.existsSync(entry) && fs.statSync(entry).isFile());
    assert(file, `Missing module: ${candidate}`);
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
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
      assert(
        !/supabase|next\/headers|next\/cache|auth-helpers|server-only/.test(name),
        `Preparation guidance must not add an account or database dependency: ${name}`,
      );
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
  return html.replace(/<[^>]*>/g, "").replace(/\s+/g, " ").trim();
}

let activeLocale = "en";
let distinctShipping = false;
let settingsCalls = 0;
const messages = new Map();
function getMessages(locale) {
  if (!messages.has(locale)) {
    messages.set(locale, JSON.parse(fs.readFileSync(`messages/${locale}.json`, "utf8")));
  }
  return messages.get(locale);
}

function LocalizedLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"));
  return React.createElement("a", {
    ...props,
    href: `/${activeLocale}${href === "/" ? "" : href}`,
  }, children);
}

const requestContext = {
  "@/i18n/navigation": { Link: LocalizedLink },
  "next-intl/server": {
    getLocale: async () => activeLocale,
    getTranslations: async (options) => {
      const namespace = typeof options === "string" ? options : options.namespace;
      const locale = typeof options === "string" ? activeLocale : options.locale;
      const values = getMessages(locale)[namespace];
      return (key) => {
        if (distinctShipping && namespace === "supportPages" && /orderGuideS6P[34]/.test(key)) {
          return key === "orderGuideS6P3" ? "Distinct carrier condition." : "Distinct destination condition.";
        }
        assert.equal(typeof values[key], "string", `${locale}:${namespace}.${key}`);
        return values[key];
      };
    },
  },
  "@/lib/site-settings": {
    getSiteSettings: async () => { settingsCalls++; return {}; },
    getPublicSiteContact: () => ({}),
  },
  // Keep the real guide children, breadcrumbs and metadata. Only the shared
  // asynchronous support shell is replaced for ordinary ReactDOMServer.
  "@/components/store/support-page-shell": {
    SupportPageShell: ({ title, children }) => React.createElement(
      "main", null, React.createElement("h1", null, title), children,
    ),
  },
};
const load = createLoader(requestContext);
const { OrderPreparationChecklist } = load("src/components/store/order-preparation-checklist.tsx");
const guide = load("src/app/[locale]/(storefront)/order-guide/page.tsx");
const { MIN_ORDER_USD } = load("src/lib/currency.ts");
const { locales } = load("src/i18n/routing.ts");

async function main() {
  for (const locale of ["en", "ko"]) {
    activeLocale = locale;
    const previousCalls = settingsCalls;
    const section = renderToStaticMarkup(OrderPreparationChecklist({ locale }));
    assert.equal(settingsCalls, previousCalls, "Checklist adds no settings read");
    assert(section.includes('<section id="order-preparation"'));
    assert.equal([...section.matchAll(/<th scope="row"/g)].length, 4);
    assert.equal([...section.matchAll(/<th scope="col"/g)].length, 2);
    assert.match(section, /SKU/);
    assert.match(section, locale === "en" ? /barcode/ : /바코드/);
    assert.match(section, /MOQ/);
    assert.match(section, locale === "en" ? /sales country and sales channel/ : /판매 국가와 판매 채널/);
    assert.match(section, /Excel/);
    assert.match(section, locale === "en" ? /are drafts/ : /초안입니다/);
    assert.match(section, locale === "en" ? /over USD 1,000/ : /미화 1,000달러를 초과/);
    assert.equal(MIN_ORDER_USD, 1000);
    assert(section.includes(`href="/${locale}"`), "Contextual link returns to same-language home");
    assert(section.includes(`href="/${locale}/wholesale-inquiry"`));
    assert(!/<script\b|application\/ld\+json|schema\.org|FAQPage|HowTo/.test(section));

    const html = renderToStaticMarkup(await guide.default());
    assert.equal(settingsCalls, previousCalls + 1, "Guide keeps its one existing settings read");
    assert(html.includes(section), "Actual guide integrates checklist in server output");
    const firstStep = getMessages(locale).supportPages.orderGuideS1Title;
    assert(html.indexOf('id="order-preparation"') < html.indexOf(firstStep));
    const headings = [...html.matchAll(/<h1\b[^>]*>(.*?)<\/h1>/g)];
    assert.equal(headings.length, 1);
    const expectedTitle = locale === "en"
      ? "How to Order Korean Cosmetics Wholesale"
      : "한국 화장품 도매 주문 가이드";
    assert.equal(plain(headings[0][1]), expectedTitle);
    const metadata = await guide.generateMetadata();
    assert.equal(metadata.title, `${expectedTitle} | HMT KOREA`);
    assert.equal(metadata.alternates.canonical, `https://www.hmtkorea.com/${locale}/order-guide`);
    const schemas = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)]
      .map((entry) => JSON.parse(entry[1]));
    assert.equal(schemas.length, 1);
    assert.equal(schemas[0]["@type"], "BreadcrumbList");
    assert.deepEqual(schemas[0].itemListElement.map((entry) => [entry.name, entry.item]), [
      ["HMT KOREA", `https://www.hmtkorea.com/${locale}`],
      [expectedTitle, `https://www.hmtkorea.com/${locale}/order-guide`],
    ]);
    const repeatedShipping = getMessages(locale).supportPages.orderGuideS6P3;
    assert.equal(html.split(repeatedShipping).length - 1, 1, "Identical shipping paragraphs appear once");
  }

  for (const locale of locales.filter((entry) => !["en", "ko"].includes(entry))) {
    activeLocale = locale;
    assert.equal(renderToStaticMarkup(OrderPreparationChecklist({ locale })), "");
    const html = renderToStaticMarkup(await guide.default());
    assert(!html.includes('id="order-preparation"'));
    assert.equal(plain(html.match(/<h1\b[^>]*>(.*?)<\/h1>/)[1]), getMessages(locale).supportPages.orderGuideTitle);
    const metadata = await guide.generateMetadata();
    assert(metadata.title.startsWith(getMessages(locale).supportPages.orderGuideTitle));
    assert.equal(metadata.alternates.canonical, `https://www.hmtkorea.com/${locale}/order-guide`);
  }
  assert.equal(renderToStaticMarkup(OrderPreparationChecklist({ locale: "unknown" })), "");

  activeLocale = "ja";
  distinctShipping = true;
  const distinct = renderToStaticMarkup(await guide.default());
  assert(distinct.includes("Distinct carrier condition."));
  assert(distinct.includes("Distinct destination condition."));
  distinctShipping = false;

  const alternateLoad = createLoader({
    ...requestContext,
    "@/lib/currency": { MIN_ORDER_USD: 1234 },
  });
  const alternate = alternateLoad("src/components/store/order-preparation-checklist.tsx");
  for (const locale of ["en", "ko"]) {
    activeLocale = locale;
    const html = renderToStaticMarkup(alternate.OrderPreparationChecklist({ locale }));
    assert(html.includes("1,234"));
    assert(!html.includes("1,000"));
  }
  console.log("PASS guide checklist SSR, localized informational titles and home links, dynamic strict minimum, genuine breadcrumbs and safe shipping deduplication");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
