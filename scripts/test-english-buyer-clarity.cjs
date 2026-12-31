const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");
const { createTranslator } = require("use-intl/core");

let locale = "en";
let settingsCalls = 0;
const messages = new Map();
function messagesFor(language) {
  if (!messages.has(language)) {
    messages.set(language, JSON.parse(fs.readFileSync(`messages/${language}.json`, "utf8")));
  }
  return messages.get(language);
}
function translator(namespace, language = locale) {
  return createTranslator({
    locale: language,
    messages: messagesFor(language),
    namespace,
    onError: (error) => { throw error; },
  });
}
function LocalLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"));
  return React.createElement("a", {
    ...props,
    href: `/${locale}${href === "/" ? "" : href}`,
  }, children);
}

// Keep the real copy, guide, FAQ, payment page and shared support shell.
// Replace only framework request context and the guide's existing settings read.
function createLoader() {
  const cache = new Map();
  const overrides = {
    "@/i18n/navigation": { Link: LocalLink },
    "next-intl/server": {
      getLocale: async () => locale,
      getTranslations: async (options) => translator(
        typeof options === "string" ? options : options.namespace,
        typeof options === "string" ? locale : options.locale,
      ),
    },
    "@/lib/site-settings": {
      getSiteSettings: async () => { settingsCalls++; return {}; },
      getPublicSiteContact: () => ({}),
    },
  };
  function load(candidate) {
    const absolute = path.resolve(candidate);
    const file = [absolute, `${absolute}.ts`, `${absolute}.tsx`, `${absolute}.json`]
      .find((name) => fs.existsSync(name) && fs.statSync(name).isFile());
    assert(file, candidate);
    if (file.endsWith(".css")) return {};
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
      assert(!/supabase|next\/(?:headers|cache)|server-only/.test(name), `Unexpected data read: ${name}`);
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

async function main() {
  const load = createLoader();
  const { locales } = load("src/i18n/routing.ts");
  const { MIN_ORDER_USD, DEFAULT_USD_KRW_RATE, cartMeetsMinOrderUsd } = load("src/lib/currency.ts");
  const { getHomepageBuyerCopy } = load("src/lib/store/homepage-buyer-copy.ts");
  const { HomepageBuyerQuestions } = load("src/components/store/homepage-buyer-guide.tsx");
  const shell = load("src/components/store/support-page-shell.tsx");
  const guide = load("src/app/[locale]/(storefront)/order-guide/page.tsx");
  const faq = load("src/app/[locale]/(storefront)/faq/page.tsx");
  const payment = load("src/app/[locale]/(storefront)/payment/page.tsx");
  async function renderSupportPage(page) {
    const element = await page.default();
    assert.equal(element.type, shell.SupportPageShell);
    return renderToStaticMarkup(await element.type(element.props));
  }

  // Exercise the real ICU formatter, preserving one dynamic amount argument.
  const keys = [
    ["cart.errors", "minOrderNotMet"],
    ["supportDesign", "minimum"],
    ["supportDesign", "payment1Body"],
    ["supportDesign", "faqMinimumAnswer"],
  ];
  for (const amount of [MIN_ORDER_USD, 1234]) {
    for (const [namespace, key] of keys) {
      const text = translator(namespace, "en")(key, { amount });
      assert.match(text, new RegExp(`over USD ${amount}`), `${namespace}.${key}`);
      assert.match(text, /(?:excluding shipping|shipping excluded)/, `${namespace}.${key}`);
      assert(!/[{}]/.test(text), `${namespace}.${key}: no unresolved ICU values`);
      if (amount !== MIN_ORDER_USD) assert(!text.includes(String(MIN_ORDER_USD)));
    }
  }
  assert.equal(cartMeetsMinOrderUsd(MIN_ORDER_USD * DEFAULT_USD_KRW_RATE, DEFAULT_USD_KRW_RATE), false);
  assert.equal(cartMeetsMinOrderUsd((MIN_ORDER_USD + 0.01) * DEFAULT_USD_KRW_RATE, DEFAULT_USD_KRW_RATE), true);

  const englishCopy = getHomepageBuyerCopy("en");
  const leadTimeQuestion = englishCopy.questions.at(-1);
  assert.equal(englishCopy.questions.length, 6);
  assert.match(leadTimeQuestion.question, /ready for collection/);
  assert.match(leadTimeQuestion.answer, /confirmed with your quotation/);
  for (const factor of ["products", "stock", "quantities", "packing"]) {
    assert(leadTimeQuestion.answer.includes(factor));
  }
  assert(!/\d|\b(?:hours?|days?|weeks?|guarantee|immediately)\b/i.test(leadTimeQuestion.answer));

  for (const language of locales) {
    locale = language;
    const priorReads = settingsCalls;
    const questions = renderToStaticMarkup(HomepageBuyerQuestions({ locale }));
    assert.equal(settingsCalls, priorReads, "Home answers add no data read");
    assert.equal((questions.match(/<details\b/g) || []).length, locale === "en" ? 6 : locale === "ko" ? 5 : 0);
    if (locale === "en") {
      assert(questions.includes(leadTimeQuestion.answer));
      assert(questions.includes('href="/en/order-guide#order-processing"'));
    } else {
      assert(!questions.includes("ready for collection"));
      assert(!questions.includes("#order-processing"));
    }
    const guideHtml = await renderSupportPage(guide);
    assert.equal(settingsCalls, priorReads + 1, "Guide keeps one existing settings read");
    const heading = guideHtml.match(/<h2\b[^>]*\bid="order-processing"[^>]*>(.*?)<\/h2>/);
    assert(heading, `${locale}: the homepage fragment resolves to a semantic heading`);
    assert.equal(plain(heading[1]), messagesFor(locale).supportPages.orderGuideS5Title);
    assert.equal((guideHtml.match(/id="order-processing"/g) || []).length, 1);
    assert.equal((guideHtml.match(/<h1\b/g) || []).length, 1);
    assert(!guideHtml.includes('id="order-processing" hidden'));
    const metadata = await guide.generateMetadata();
    assert.equal(metadata.alternates.canonical, `https://www.hmtkorea.com/${locale}/order-guide`);
  }

  locale = "en";
  for (const page of [faq, payment]) {
    const priorReads = settingsCalls;
    const html = await renderSupportPage(page);
    assert.equal(settingsCalls, priorReads, "Support wording adds no settings read");
    const text = plain(html);
    assert(text.includes(translator("supportDesign")("minimum", { amount: MIN_ORDER_USD })));
    assert(text.includes(translator("supportDesign")(page === faq ? "faqMinimumAnswer" : "payment1Body", { amount: MIN_ORDER_USD })));
    assert(!text.includes(`The minimum product order value is USD ${MIN_ORDER_USD}`));
  }
  console.log("PASS English strict minimum in real ICU messages and support SSR, EN-only preparation FAQ, real localized guide heading target, unchanged canonical and data reads");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
