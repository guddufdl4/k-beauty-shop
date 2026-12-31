/* eslint-disable @typescript-eslint/no-require-imports -- CommonJS regression runner loads real TS modules. */
const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

let activeLocale = "en";
let brandReads = 0;
let liveBrandGroups = { featured: [], more: [] };
function LocalizedLink({ href, children, prefetch, ...props }) {
  void prefetch;
  return React.createElement("a", {
    ...props,
    href: /^https:\/\//.test(href)
      ? href
      : `/${activeLocale}${href === "/" ? "" : href}`,
  }, children);
}
function Artwork({ fill, preload, ...props }) {
  void fill;
  void preload;
  return React.createElement("img", props);
}
// Execute real helpers and the real home server component. Replace only the
// existing framework context, artwork and nav-brand read; reject new DB reads.
const overrides = {
  "@/i18n/navigation": { Link: LocalizedLink },
  "next-intl/server": { getTranslations: async () => (key) => key },
  "next/image": {
    __esModule: true,
    default: Artwork,
    getImageProps: (props) => ({ props }),
  },
  "@/lib/supabase/brand-hub": {
    getNavBrandGroups: async () => {
      brandReads++;
      return liveBrandGroups;
    },
  },
  "@/lib/product-images": {
    getCategoryPlaceholderUrl: () => "/test-category.webp",
    resolveHomeCategoryImageUrls: () => ({}),
  },
  "./home-campaign-product": {
    HomeCampaignProduct: () => { throw new Error("No selected products in this fixture"); },
  },
};
const cache = new Map();
function load(candidate) {
  const absolute = path.resolve(candidate);
  const file = [absolute, `${absolute}.ts`, `${absolute}.tsx`, `${absolute}.json`]
    .find((value) => fs.existsSync(value) && fs.statSync(value).isFile());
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
  const req = (name) => {
    if (Object.hasOwn(overrides, name)) return overrides[name];
    assert(!/supabase|next\/headers|next\/cache|server-only/.test(name), name);
    if (name.startsWith("@/")) return load(`src/${name.slice(2)}`);
    if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
    return nativeRequire(name);
  };
  new Function("require", "module", "exports", compiled)(req, mod, mod.exports);
  return mod.exports;
}

const { resolveCampaignBrandHref } = load("src/lib/store/campaign-brand-href.ts");
const { normalizeHeroHref, mapHeroSlideCopyToBannerCopy } = load("src/lib/store/storefront-href.ts");
const { locales } = load("src/i18n/routing.ts");
const knownBrands = [
  { slug: "beauty-of-joseon", displayName: "Beauty of Joseon", logoUrl: null },
  { slug: "dralthea", displayName: "Dr.Althea", logoUrl: null },
  { slug: "anua", displayName: "ANUA", logoUrl: null },
  { slug: "skin1004", displayName: "SKIN1004", logoUrl: null },
  { slug: "torriden", displayName: "Torriden", logoUrl: null },
];
const conversions = [
  ["/products?brand=Beauty%20of%20Joseon", "/brands/beauty-of-joseon"],
  ["/products?brand=Beauty+of+Joseon", "/brands/beauty-of-joseon"],
  ["/products?brand=Dr.Althea", "/brands/dralthea"],
  ["/products?brand=ANUA", "/brands/anua"],
  ["/products?brand=anua", "/brands/anua"],
  ["/products?brand=ANUA_2", "/brands/anua"],
  ["/products?brand=SKIN1004", "/brands/skin1004"],
  ["/products?brand=Torriden", "/brands/torriden"],
];
for (const [href, expected] of conversions) {
  assert.equal(resolveCampaignBrandHref(href, knownBrands), expected, href);
  assert.equal(resolveCampaignBrandHref(href, []), href, `unavailable brand: ${href}`);
}
const preserve = [
  "/products", "/products/", "/products?brand=", "/products?brand=Unknown",
  "/products?brand=Dr.Althea(X)", "/products?brand=ANUA_999",
  "/products?brand=ANUA&category=skincare", "/products?category=skincare&brand=ANUA",
  "/products?brand=ANUA&q=serum", "/products?brand=ANUA&sort=latest",
  "/products?brand=ANUA&page=1", "/products?brand=ANUA&page=2",
  "/products?brand=ANUA&campaign=summer", "/products?brand=ANUA&category=",
  "/products?brand=ANUA&q=", "/products?brand=ANUA&brand=ANUA",
  "/products?brand=ANUA&brand=SKIN1004", "/products?brand=ANUA&",
  "/products?&brand=ANUA", "/products?%62rand=ANUA", "/products?Brand=ANUA",
  "/products?brand=ANUA#products", "/products?brand=ANUA#",
  "/products?brand=%", "/products?brand=%ZZ", "/products?brand=ANUA%00",
  "/products?brand=ANUA%0a", "/products?brand=%C0%80", "/products?brand=%ED%A0%80",
  "/products?brand=ANUA\n", " /products?brand=ANUA", "/products?brand=ANUA%26q%3Dserum",
  "/products/ANUA", "/brands/anua", "/wholesale-inquiry", "/order-guide",
  "products?brand=ANUA", "https://example.com/products?brand=ANUA",
  "https://www.hmtkorea.com/en/products?brand=ANUA", "//example.com/products?brand=ANUA",
  ...locales.map((locale) => `/${locale}/products?brand=ANUA`),
];
for (const href of preserve) {
  assert.equal(resolveCampaignBrandHref(href, knownBrands), href, `preserve intent: ${href}`);
}
assert.equal(resolveCampaignBrandHref("/products?brand=ANUA", [{ slug: "wrong-slug", displayName: "ANUA" }]), "/products?brand=ANUA");
assert.equal(resolveCampaignBrandHref("/products?brand=ANUA", [...knownBrands, knownBrands[2]]), "/brands/anua");
// Existing admin URL validation/locale normalization is unchanged.
for (const locale of locales) {
  const source = `/${locale}/products?brand=ANUA&category=skincare`;
  assert.equal(normalizeHeroHref(source, "/products"), "/products?brand=ANUA&category=skincare");
  assert.equal(mapHeroSlideCopyToBannerCopy({ button_link: source }).shopBestSellersHref, "/products?brand=ANUA&category=skincare");
}

function campaignTargets(html) {
  return [...html.matchAll(/<a\b([^>]*)>/g)]
    .filter(([, attrs]) => /class="refresh-(?:hero-image|campaign-card)"/.test(attrs))
    .map(([, attrs]) => attrs.match(/\bhref="([^"]*)"/)[1].replace(/&amp;/g, "&"));
}
const slides = conversions.filter((_, index) => [0, 2, 3, 6].includes(index))
  .map(([href], index) => ({ id: `campaign-${index}`, src: `/campaign-${index}.webp`, href, brandLabel: `Brand ${index}`, copy: { badge: `Brand ${index}` } }));
const originalSlides = JSON.stringify(slides);
const fixture = { products: [], selectedProducts: [], categories: [], slides, usdKrwRate: 1350, signInToViewPriceLabel: "Sign in to view price" };
async function homeHtml(props = fixture) {
  const before = brandReads;
  const { HomepageRefresh } = load("src/components/store/homepage-refresh.tsx");
  const html = renderToStaticMarkup(await HomepageRefresh({ ...props, locale: activeLocale }));
  assert.equal(brandReads, before + 1, "reuse the single existing nav-brand read");
  return html;
}
async function main() {
  for (const locale of locales) {
    activeLocale = locale;
    // No verified live brand available: retain the previous filtered targets.
    liveBrandGroups = { featured: [], more: [] };
    assert.deepEqual(campaignTargets(await homeHtml()), slides.map((slide) => `/${locale}${slide.href}`));
    liveBrandGroups = { featured: knownBrands.slice(0, 3), more: knownBrands.slice(3) };
    assert.deepEqual(campaignTargets(await homeHtml()), [
      `/${locale}/brands/beauty-of-joseon`, `/${locale}/brands/dralthea`,
      `/${locale}/brands/anua`, `/${locale}/brands/skin1004`,
    ]);
    const special = [
      "/products?brand=ANUA&category=skincare", "/products?brand=ANUA&q=serum",
      "/products?brand=ANUA&sort=latest", "https://example.com/products?brand=ANUA",
    ];
    const specialSlides = slides.map((slide, index) => ({ ...slide, href: special[index] }));
    assert.deepEqual(campaignTargets(await homeHtml({ ...fixture, slides: specialSlides })), special.map((href) => /^https:\/\//.test(href) ? href : `/${locale}${href}`));
  }
  assert.equal(JSON.stringify(slides), originalSlides, "SSR leaves stored campaign input unchanged");
  console.log(JSON.stringify({ status: "PASS", conversions: conversions.length, preservedInputs: preserve.length, homeLocales: locales.length, homeRenders: locales.length * 3, existingBrandReads: brandReads }));
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
