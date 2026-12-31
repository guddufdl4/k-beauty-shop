const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

// Execute the real TS/TSX modules. Only framework request context, artwork,
// and the pre-existing brand lookup are replaced for an offline SSR check.
function createLoader(overrides = {}) {
  const cache = new Map();
  function resolveFile(candidate) {
    return [candidate, `${candidate}.ts`, `${candidate}.tsx`, `${candidate}.json`]
      .find((file) => fs.existsSync(file) && fs.statSync(file).isFile());
  }
  function load(relative) {
    const file = resolveFile(path.resolve(relative));
    assert(file, `Module not found: ${relative}`);
    if (cache.has(file)) return cache.get(file).exports;
    if (file.endsWith(".css")) return {};
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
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
    const req = (name) => {
      if (Object.hasOwn(overrides, name)) return overrides[name];
      assert(
        !/supabase|auth-helpers|next\/headers|next\/cache|server-only/.test(name),
        `Buyer copy must not add a database or account dependency: ${name}`,
      );
      if (name.startsWith("@/")) return load(`src/${name.slice(2)}`);
      if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
      return nativeRequire(name);
    };
    new Function("require", "module", "exports", compiled)(req, mod, mod.exports);
    return mod.exports;
  }
  return load;
}

function textOf(html) {
  return html
    .replace(/<[^>]*>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function linksOf(html) {
  return [...html.matchAll(/<a\b[^>]*\bhref="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g)]
    .map((match) => ({ href: match[1].replace(/&amp;/g, "&"), text: textOf(match[2]) }));
}

let activeLocale = "en";
function LocalizedLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"), `Expected a local buyer resource: ${href}`);
  return React.createElement(
    "a",
    { ...props, href: `/${activeLocale}${href === "/" ? "" : href}` },
    children,
  );
}

function Artwork({ fill, preload, ...props }) {
  void fill;
  void preload;
  return React.createElement("img", props);
}

const translationOverrides = {
  "@/i18n/navigation": { Link: LocalizedLink },
  "next-intl/server": {
    getTranslations: async () => (key) => key,
  },
};
const currency = createLoader()("src/lib/currency.ts");
let brandLookupCalls = 0;
const loader = createLoader({
  ...translationOverrides,
  "next/image": {
    __esModule: true,
    default: Artwork,
    getImageProps: (props) => ({ props }),
  },
  "@/lib/supabase/brand-hub": {
    getNavBrandGroups: async () => {
      brandLookupCalls++;
      return { featured: [] };
    },
  },
  "@/lib/product-images": {
    getCategoryPlaceholderUrl: () => "/test-category.webp",
    resolveHomeCategoryImageUrls: () => ({}),
  },
  "./home-campaign-product": {
    HomeCampaignProduct() {
      throw new Error("The public empty-selection fixture must not render a price card");
    },
  },
});

function checkNoInventedCommerce(html) {
  assert(!/application\/ld\+json|schema\.org\/(?:Product|Offer|FAQPage)/i.test(html));
  assert(!/\b(?:FAQPage|AggregateRating|AggregateOffer)\b/.test(html));
  for (const privateValue of ["827451.98", "INTERNAL-SUPPLIER-ONLY", "private_stock_987"]) {
    assert(!html.includes(privateValue), `Public buyer output leaked ${privateValue}`);
  }
}

async function main() {
  const { HomepageRefresh } = loader("src/components/store/homepage-refresh.tsx");
  const { HomepageBuyerEssentials, HomepageBuyerQuestions } = loader(
    "src/components/store/homepage-buyer-guide.tsx",
  );
  const { locales } = loader("src/i18n/routing.ts");
  const fixture = {
    products: [{
      id: "private-fixture",
      name: "Unselected catalog product",
      wholesale_price: 827451.98,
      stock: "private_stock_987",
      source_row: { note: "INTERNAL-SUPPLIER-ONLY" },
    }],
    selectedProducts: [],
    categories: [],
    slides: [],
    usdKrwRate: currency.DEFAULT_USD_KRW_RATE,
    signInToViewPriceLabel: "Sign in for approved pricing",
  };

  for (const locale of ["en", "ko"]) {
    activeLocale = locale;
    const priorLookups = brandLookupCalls;
    const home = renderToStaticMarkup(await HomepageRefresh({ ...fixture, locale }));
    assert.equal(brandLookupCalls, priorLookups + 1, `${locale}: only the existing home brand read`);
    const headings = [...home.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/g)];
    assert.equal(headings.length, 1, `${locale}: one accessible main heading`);
    const headline = textOf(headings[0][1]);
    if (locale === "en") {
      assert.match(headline, /^Korean cosmetics wholesale\.$/i);
      assert(!headline.includes("cosmeticswholesale"));
    } else {
      assert.match(headline, /^한국 화장품 도매,\s+당신의 비즈니스로\.$/);
    }

    const essentials = renderToStaticMarkup(
      await HomepageBuyerEssentials({ locale }),
    );
    const questions = renderToStaticMarkup(await HomepageBuyerQuestions({ locale }));
    assert.equal(brandLookupCalls, priorLookups + 1, `${locale}: buyer copy adds no catalog reads`);
    assert(essentials.trim(), `${locale}: order essentials are server-rendered`);
    assert(questions.trim(), `${locale}: buyer answers are server-rendered`);
    assert(home.includes(essentials), `${locale}: essentials are integrated in home SSR`);
    assert(home.includes(questions), `${locale}: answers are integrated in home SSR`);
    assert(!/<h1\b/.test(essentials + questions), `${locale}: no competing main heading`);

    const details = [...questions.matchAll(/<details\b[^>]*>([\s\S]*?)<\/details>/g)];
    assert.equal(details.length, locale === "en" ? 6 : 5, `${locale}: native, readable buyer questions`);
    for (const [, detail] of details) {
      const summary = detail.match(/<summary\b[^>]*>([\s\S]*?)<\/summary>/);
      assert(summary && textOf(summary[1]), `${locale}: every question has a native label`);
      assert(textOf(detail.replace(summary[0], "")).length > 40);
    }
    const buyerHtml = essentials + questions;
    const buyerLinks = linksOf(buyerHtml);
    assert(buyerLinks.length >= 3, `${locale}: buyer resources are directly reachable`);
    for (const link of buyerLinks) {
      const url = new URL(link.href, "https://www.hmtkorea.com");
      assert.equal(url.origin, "https://www.hmtkorea.com");
      assert(url.pathname.startsWith(`/${locale}/`), `${locale}: ${link.href}`);
      assert(!/\/(?:en|ko)\/(?:en|ko)\//.test(url.pathname), link.href);
      assert(link.text.length > 3, `${locale}: resource links have useful visible text`);
    }
    for (const resource of ["order-guide", "shipping", "about"]) {
      assert(
        buyerLinks.some((link) => new URL(link.href, "https://www.hmtkorea.com").pathname === `/${locale}/${resource}`),
        `${locale}: link to the actual ${resource} resource`,
      );
    }
    const buyerText = textOf(buyerHtml);
    const publicAmount = new RegExp(`USD\\s*${currency.MIN_ORDER_USD.toLocaleString("en-US")}`);
    assert(publicAmount.test(buyerText), `${locale}: current minimum is visible`);
    assert.match(buyerText, locale === "en" ? /(?:over|exceed|more than)\s+USD\s*1,000/i : /USD\s*1,000\s*초과/);
    checkNoInventedCommerce(home);
    checkNoInventedCommerce(buyerHtml);
  }

  // Do not publish English buyer terms into a translation that was not reviewed.
  for (const locale of [...locales.filter((value) => !["en", "ko"].includes(value)), "unknown"]) {
    activeLocale = locale;
    assert.equal(renderToStaticMarkup(await HomepageBuyerEssentials({ locale })), "", locale);
    assert.equal(renderToStaticMarkup(await HomepageBuyerQuestions({ locale })), "", locale);
  }

  // A future configuration change must update both public sections without
  // needing another manual copy edit. Exercise an alternate exported threshold.
  const alternateCurrency = { ...currency, MIN_ORDER_USD: 1234 };
  const alternateLoader = createLoader({
    ...translationOverrides,
    "@/lib/currency": alternateCurrency,
  });
  const alternateGuide = alternateLoader("src/components/store/homepage-buyer-guide.tsx");
  for (const locale of ["en", "ko"]) {
    activeLocale = locale;
    const html = renderToStaticMarkup(
      React.createElement(React.Fragment, null,
        await alternateGuide.HomepageBuyerEssentials({ locale }),
        await alternateGuide.HomepageBuyerQuestions({ locale }),
      ),
    );
    assert.match(textOf(html), /USD\s*1,234/, locale);
    assert(!/USD\s*1,000/.test(textOf(html)), `${locale}: no obsolete hardcoded threshold`);
  }

  const rate = currency.DEFAULT_USD_KRW_RATE;
  assert.equal(currency.cartMeetsMinOrderUsd(currency.MIN_ORDER_USD * rate, rate), false);
  assert.equal(currency.cartMeetsMinOrderUsd((currency.MIN_ORDER_USD + 0.01) * rate, rate), true);
  console.log("PASS homepage keyword headings and whitespace, EN/KO buyer SSR, locale resource links, dynamic minimum and strict order boundary, native questions and no invented commerce markup");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
