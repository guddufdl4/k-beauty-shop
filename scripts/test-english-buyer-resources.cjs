const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

function createLoader(overrides) {
  const cache = new Map();
  function load(relative) {
    const candidate = path.resolve(relative);
    const file = [candidate, `${candidate}.ts`, `${candidate}.tsx`, `${candidate}.json`]
      .find((name) => fs.existsSync(name) && fs.statSync(name).isFile());
    assert(file, relative);
    if (cache.has(file)) return cache.get(file).exports;
    if (file.endsWith(".json")) return JSON.parse(fs.readFileSync(file, "utf8"));
    const mod = { exports: {} };
    cache.set(file, mod);
    const nativeRequire = createRequire(file);
    const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
      compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022, jsx: ts.JsxEmit.ReactJSX, esModuleInterop: true },
    }).outputText;
    const req = (name) => {
      if (Object.hasOwn(overrides, name)) return overrides[name];
      assert(!/supabase|next\/(?:cache|headers)|server-only/.test(name), `Unmocked data dependency: ${name}`);
      if (name.startsWith("@/")) return load(`src/${name.slice(2)}`);
      if (name.startsWith(".")) return load(path.resolve(path.dirname(file), name));
      return nativeRequire(name);
    };
    new Function("require", "module", "exports", compiled)(req, mod, mod.exports);
    return mod.exports;
  }
  return load;
}

let locale = "en";
let state;
let productCalls;
const navCategories = ["skincare", "makeup", "mask-pack", "suncare", "haircare", "bodycare"];
const categories = [...navCategories, "skin-toner"].map((slug) => ({ id: slug, slug, name: slug }));
function reset(changes = {}) {
  state = { totalCount: 100, countAvailable: true, error: null, ...changes };
  productCalls = [];
}
function LocalLink({ href, children, prefetch, ...props }) {
  void prefetch;
  return React.createElement("a", { ...props, href: `/${locale}${href === "/" ? "" : href}` }, children);
}
const fail = (kind, detail = "") => { throw new Error(`${kind}:${typeof detail === "string" ? detail : JSON.stringify(detail)}`); };
const noop = () => null;
const overrides = {
  "next/navigation": { notFound: () => fail("NOT_FOUND"), permanentRedirect: (href) => fail("PERMANENT_REDIRECT", href) },
  "next-intl/server": { getLocale: async () => locale, getTranslations: async () => (key) => key },
  "@/i18n/navigation": { Link: LocalLink, redirect: (target) => fail("REDIRECT", target) },
  "@/lib/currency-rate": { getUsdKrwRate: async () => 1350 },
  "@/lib/store/product-visibility": { resolveStorefrontAudience: async () => "guest" },
  "@/lib/store/localized-product-name": { localizeStorefrontProducts: (products) => products },
  "@/lib/store/localized-category": {
    getLocalizedCategoryName: (category) => category.name,
    localizeCategories: (items) => items,
  },
  "@/lib/supabase/products": {
    STOREFRONT_PRODUCTS_PAGE_SIZE: 24,
    getProducts: async (query) => {
      productCalls.push(query);
      return {
        products: [{ id: "one", slug: "one", name: "Catalog item", brand: "ANUA", moq: 10 }],
        totalCount: state.totalCount,
        meta: { configured: true, countAvailable: state.countAvailable, error: state.error },
      };
    },
    getStorefrontCategories: async () => ({ categories, meta: { configured: true, error: null } }),
    getCategories: async () => ({ categories, meta: { configured: true, error: null } }),
    getProductBrands: async () => ({ brands: ["ANUA"] }),
  },
  "@/lib/supabase/brand-hub": {
    resolveBrandHubEntry: async (slug) => ["anua", "ANUA"].includes(slug) ? { slug: "anua", displayName: "ANUA", filterBrand: "ANUA" } : null,
    getBrandHubLogoUrl: async () => null,
    getBrandHubCategoryTabs: async () => ({ tabs: [{ slug: "skincare", name: "Skincare", count: 100 }] }),
    isValidBrandCategorySlug: (slug, tabs) => tabs.some((tab) => tab.slug === slug),
    getRelatedBrandHubEntries: async () => [],
  },
  "@/components/store/product-card": { ProductCard: ({ product }) => React.createElement("div", null, product.name) },
  "@/components/store/empty-state": { EmptyState: ({ children }) => React.createElement("div", null, children) },
  "@/components/store/products-sidebar-search": { ProductCatalogSidebar: noop },
  "@/components/store/products-pagination": { ProductsPagination: noop },
  "@/components/store/related-search-terms": { RelatedSearchTerms: noop },
  "@/components/store/category-landing-seo": { CategoryLandingSeo: ({ intro }) => React.createElement("p", null, intro) },
  "@/components/store/brand-logo": { BrandLogo: noop },
  "@/components/store/brand-hub-category-tabs": { BrandHubCategoryTabs: noop },
  "@/components/store/brand-hub-pagination": { BrandHubPagination: noop },
  "@/components/store/brand-hub-seo-sections": { BrandHubAvailableCategories: noop, BrandHubRelatedBrands: noop, BrandHubWholesaleCta: noop },
};
const load = createLoader(overrides);
const catalog = load("src/app/[locale]/(storefront)/products/page.tsx");
const brand = load("src/app/[locale]/(storefront)/brands/[slug]/page.tsx");
const { getCategorySeo } = load("src/lib/seo/catalog-copy.ts");
const hasResources = (html) => html.includes("Planning a wholesale order?");
const homeResource = (html) => /<a\b[^>]*href="\/en"[^>]*>Korean cosmetics wholesale at HMT KOREA<\/a>/.test(html);
const props = (query = {}) => ({ searchParams: Promise.resolve(query) });
const brandProps = (query = {}, slug = "anua") => ({ ...props(query), params: Promise.resolve({ slug }) });
async function renderCatalog(query = {}, context = {}) {
  reset(context);
  const html = renderToStaticMarkup(await catalog.default(props(query)));
  assert.equal(productCalls.length, 1, "Buyer resources add no catalog fetches");
  assert.equal(productCalls[0].audience, "guest");
  return html;
}

(async () => {
  for (const category of [undefined, ...navCategories]) {
    const query = category ? { category } : {};
    const html = await renderCatalog(query);
    assert(hasResources(html), category ?? "catalog");
    assert(homeResource(html), category ?? "catalog");
    assert(html.includes('href="/en/order-guide"'));
    assert.equal((html.match(/Planning a wholesale order\?/g) || []).length, 1);
  }
  for (const query of [{ q: "toner" }, { brand: "ANUA" }, { sort: "trending" }, { sort: "unknown" }, { category: "skincare", sort: "sale" }, { category: "skin-toner" }, { page: "2" }]) {
    assert(!hasResources(await renderCatalog(query)), JSON.stringify(query));
  }
  assert(!hasResources(await renderCatalog({}, { totalCount: 0 })));
  assert(!hasResources(await renderCatalog({}, { error: "offline" })));
  assert(hasResources(await renderCatalog({}, { totalCount: 0, countAvailable: false })), "An unavailable count is not a known-empty catalog");
  reset();
  await assert.rejects(catalog.default(props({ category: "not-a-category" })), /NOT_FOUND/);
  for (const lang of ["ko", "ja", "zh", "vi", "id", "th"]) {
    locale = lang;
    assert(!hasResources(await renderCatalog({ category: "skincare" })), lang);
  }
  locale = "en";

  // Resources must render even when a category has only its introductory paragraph.
  const singleParagraphPage = createLoader({
    ...overrides,
    "@/lib/seo/catalog-copy": {
      ...load("src/lib/seo/catalog-copy.ts"),
      getCategorySeo: (...args) => ({ ...getCategorySeo(...args), body: getCategorySeo(...args).body.split("\n\n")[0] }),
    },
  })("src/app/[locale]/(storefront)/products/page.tsx");
  reset();
  const singleParagraphHtml = renderToStaticMarkup(await singleParagraphPage.default(props({ category: "skincare" })));
  assert(hasResources(singleParagraphHtml));
  assert(homeResource(singleParagraphHtml));

  // Preserve genuine additional category paragraphs if editorial copy grows.
  const withExtraParagraph = createLoader({
    ...overrides,
    "@/lib/seo/catalog-copy": {
      ...load("src/lib/seo/catalog-copy.ts"),
      getCategorySeo: (...args) => ({ ...getCategorySeo(...args), body: `${getCategorySeo(...args).body}\n\nAdditional category buying guidance.` }),
    },
  })("src/app/[locale]/(storefront)/products/page.tsx");
  for (const lang of ["en", "ko"]) {
    locale = lang;
    reset();
    const html = renderToStaticMarkup(await withExtraParagraph.default(props({ category: "skincare" })));
    assert(html.includes("Additional category buying guidance."));
    assert.equal(hasResources(html), lang === "en");
  }
  locale = "en";

  for (const [query, context, expected] of [[{}, {}, true], [{ page: "2" }, {}, false], [{ category: "skincare" }, {}, false], [{}, { totalCount: 0 }, false], [{}, { error: "offline" }, false]]) {
    reset(context);
    const html = renderToStaticMarkup(await brand.default(brandProps(query)));
    assert.equal(homeResource(html), expected);
    assert(!hasResources(html), "Brand hubs receive only the contextual link");
    assert.equal(productCalls.length, query.category ? 2 : 1, "No new brand data reads");
  }
  locale = "ko";
  reset();
  assert(!homeResource(renderToStaticMarkup(await brand.default(brandProps()))));
  locale = "en";
  reset();
  await assert.rejects(brand.default(brandProps({ category: "invalid" })), /NOT_FOUND/);
  reset();
  await assert.rejects(brand.default(brandProps({}, "unknown-brand")), /NOT_FOUND/);

  // Resource links must not change metadata, query canonicals or filter indexing.
  for (const [query, suffix, index] of [[{}, "/products", true], [{ category: "skincare" }, "/products?category=skincare", true], [{ q: "toner" }, "/products", false], [{ brand: "ANUA" }, "/brands/anua", false], [{ sort: "latest" }, "/products", false]]) {
    reset();
    const metadata = await catalog.generateMetadata(props(query));
    assert.equal(metadata.alternates.canonical, `https://www.hmtkorea.com/en${suffix}`);
    assert.equal(metadata.robots.index, index);
  }
  reset();
  const brandMeta = await brand.generateMetadata(brandProps());
  assert.equal(brandMeta.alternates.canonical, "https://www.hmtkorea.com/en/brands/anua");
  const categoryBrandMeta = await brand.generateMetadata(brandProps({ category: "skincare" }));
  assert.equal(categoryBrandMeta.robots.index, false);
  console.log("PASS actual catalog/brand SSR buyer links, single-paragraph category regression, query/page/locale/error gates, genuine follow-up copy and unchanged canonicals/robots/data reads");
})().catch((error) => { console.error(error); process.exitCode = 1; });
