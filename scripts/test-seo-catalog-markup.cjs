const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const ts = require("typescript");
const cache = new Map();

function load(relative, overrides = {}) {
  const file = path.resolve(relative);
  if (cache.has(file)) return cache.get(file).exports;
  const mod = { exports: {} };
  cache.set(file, mod);
  const nativeRequire = createRequire(file);
  const compiled = ts.transpileModule(fs.readFileSync(file, "utf8"), {
    compilerOptions: {
      module: ts.ModuleKind.CommonJS,
      target: ts.ScriptTarget.ES2022,
      jsx: ts.JsxEmit.ReactJSX,
    },
  }).outputText;
  const req = (name) =>
    Object.hasOwn(overrides, name)
      ? overrides[name]
      : name.startsWith("@/")
        ? load(`src/${name.slice(2)}.ts`)
        : nativeRequire(name);
  new Function("require", "module", "exports", compiled)(req, mod, mod.exports);
  return mod.exports;
}

const { catalogItemPageJsonLd, breadcrumbJsonLd } = load(
  "src/lib/seo/json-ld.ts",
);
const { JsonLd } = load("src/components/store/json-ld.tsx");
const base = {
  locale: "en",
  name: "Test Serum 30ml",
  brand: "Test Brand",
  description: "Catalog description",
  slug: "test-serum",
  sku: "HMT-123",
  barcode: "8809447256221",
  image: "/images/serum.webp",
};
const page = catalogItemPageJsonLd(base);
assert.equal(page["@type"], "ItemPage");
assert.equal(page.url, "https://www.hmtkorea.com/en/products/test-serum");
assert.equal(page["@id"], `${page.url}#webpage`);
assert.equal(page.inLanguage, "en");
assert.equal(page.publisher["@id"], "https://www.hmtkorea.com/#organization");
assert.equal(page.isPartOf["@id"], "https://www.hmtkorea.com/#website");
assert.equal(
  page.primaryImageOfPage.url,
  "https://www.hmtkorea.com/images/serum.webp",
);
assert.equal(page.mainEntity["@type"], "Thing");
assert(
  page.mainEntity.identifier.some(
    (value) => value.propertyID === "SKU" && value.value === "HMT-123",
  ),
);
assert(
  page.mainEntity.identifier.some(
    (value) => value.propertyID === "GTIN-13" && value.value === base.barcode,
  ),
);

function checkPublicCatalog(value) {
  if (!value || typeof value !== "object") return;
  assert(
    ![
      "Product",
      "Offer",
      "AggregateOffer",
      "Review",
      "AggregateRating",
    ].includes(value["@type"]),
  );
  for (const [key, child] of Object.entries(value)) {
    assert(
      ![
        "price",
        "wholesale_price",
        "offers",
        "review",
        "aggregateRating",
        "stock",
        "source_row",
      ].includes(key),
      key,
    );
    if (Array.isArray(child)) child.forEach(checkPublicCatalog);
    else checkPublicCatalog(child);
  }
}
checkPublicCatalog(page);
const noIds = catalogItemPageJsonLd({
  ...base,
  barcode: "8809447256222",
  sku: "none",
  image: "javascript:alert(1)",
});
assert.equal(noIds.mainEntity.identifier, undefined);
assert.equal(noIds.primaryImageOfPage, undefined);
assert.equal(
  catalogItemPageJsonLd({ ...base, locale: "ko" }).url,
  "https://www.hmtkorea.com/ko/products/test-serum",
);
const breadcrumb = breadcrumbJsonLd("en", [
  { name: "Home", path: "" },
  { name: "Test Serum", path: "/products/test-serum" },
]);
assert.equal(breadcrumb["@type"], "BreadcrumbList");
assert.equal(breadcrumb.itemListElement[1].item, page.url);

const hostile = {
  name: '</script><script>alert("catalog")</script>',
  description: "<b>Serum & toner</b> 한국어",
};
const script = JsonLd({ data: hostile });
const serialized = script.props.dangerouslySetInnerHTML.__html;
assert(!serialized.includes("<"));
assert(serialized.includes("\\u003c/script>"));
assert.deepEqual(JSON.parse(serialized), hostile);
assert.equal(script.props.type, "application/ld+json");
const visibility = load("src/lib/store/product-visibility.ts", {
  "@/lib/supabase/auth-helpers": {
    getSessionProfile() {
      throw new Error("Public projection must not access a session");
    },
  },
  "@/lib/store/localized-product-name": {
    withLocalizedNameFields: (value) => value,
    omitProductSourceRow: (value) => ({ ...value, source_row: null }),
  },
  "@/lib/supabase/product-code": { isProductCodeColumnAvailable: () => false },
});
const publicProduct = visibility.toPublicProduct({
  name: "Test",
  meta_title: "Approved public title",
  meta_description: "Approved public description",
  price: 20000,
  wholesale_price: 8000,
  compare_at_price: 30000,
  stock: 10,
  source_row: { internal: "private" },
});
assert.equal(publicProduct.meta_title, "Approved public title");
assert.equal(publicProduct.meta_description, "Approved public description");
for (const field of [
  "price",
  "wholesale_price",
  "compare_at_price",
  "stock",
  "source_row",
])
  assert(!(field in publicProduct), field);
const { getProductSeo, productImageAlt, getCategorySeo } = load(
  "src/lib/seo/catalog-copy.ts",
);
const title = getProductSeo({
  locale: "en",
  name: "ANUA NIACINAMIDE 10% + TXA 4% SERUM 30ml",
  brand: "ANUA",
  volume: "30 ml",
  moq: 10,
  sku: "A-30",
  catalogDescription: "ANUA serum 30ml. MOQ 10.",
});
assert.equal((title.title.match(/ANUA/g) || []).length, 1);
assert.equal((title.title.match(/30\s?ml/gi) || []).length, 1);
assert.equal((title.description.match(/30\s?ml/gi) || []).length, 1);
assert.equal((title.description.match(/MOQ 10/g) || []).length, 1);
assert(title.description.includes("A-30"));
assert.equal(
  getProductSeo({
    locale: "en",
    name: "345 Relief Cream",
    brand: "Dr.Althea",
    volume: "50ml",
  }).title,
  "Dr.Althea 345 Relief Cream 50ml Wholesale | HMT KOREA",
);
assert(
  getProductSeo({
    name: "Serum 130ml",
    brand: "Brand",
    volume: "30ml",
  }).title.includes("130ml 30ml"),
);
assert.equal(productImageAlt("ANUA", "ANUA Serum 30ml"), "ANUA Serum 30ml");
assert.equal(
  productImageAlt("Dr. A", "Dr. Althea Serum"),
  "Dr. A Dr. Althea Serum",
);
assert.deepEqual(
  getProductSeo({
    name: "Test",
    brand: "Test",
    volume: "50ml",
    metaTitle: "Approved title",
    metaDescription: "Approved description",
  }),
  { title: "Approved title", description: "Approved description" },
);
for (const locale of ["en", "ko", "ja", "zh", "vi", "id", "th"]) {
  const categories = [
    "skincare",
    "makeup",
    "mask-pack",
    "suncare",
    "haircare",
    "bodycare",
  ].map((slug) => getCategorySeo(slug, locale, slug));
  assert.equal(new Set(categories.map((value) => value.body)).size, 6, locale);
  for (const category of categories) {
    assert(category.body.trim(), locale);
    assert(
      !/not generated for search engines|ranking purposes|do not invent clinical/i.test(
        category.body,
      ),
    );
  }
}
console.log(
  "PASS public catalog ItemPage, identifiers, no invented commerce data, Breadcrumb, safe JSON-LD, product titles and localized category copy",
);
