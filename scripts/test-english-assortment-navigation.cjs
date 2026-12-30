const fs = require("node:fs");
const path = require("node:path");
const assert = require("node:assert/strict");
const { createRequire } = require("node:module");
const ts = require("typescript");
const React = require("react");
const { renderToStaticMarkup } = require("react-dom/server");

let activeLocale = "en";
let brandReads = 0;
const imageCategoryRequests = [];
function LocalizedLink({ href, children, prefetch, ...props }) {
  void prefetch;
  assert.equal(typeof href, "string");
  assert(href.startsWith("/"), href);
  return React.createElement("a", {
    ...props,
    href: `/${activeLocale}${href === "/" ? "" : href}`,
  }, children);
}
function Artwork({ fill, preload, ...props }) {
  void fill;
  void preload;
  return React.createElement("img", props);
}

// Use the actual homepage and localization helpers. Only its pre-existing
// request context, artwork and brand read are replaced for offline SSR.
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
      return { featured: [] };
    },
  },
  "@/lib/product-images": {
    getCategoryPlaceholderUrl: (slug) => `/test-${slug}.webp`,
    resolveHomeCategoryImageUrls: (_products, _categories, slugs) => {
      imageCategoryRequests.push(slugs);
      return {};
    },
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

const mainSlugs = ["skincare", "makeup", "mask-pack", "suncare"];
function category(slug, active = true) {
  return { id: slug, slug, name: slug, parent_id: null, description: null, image_url: null, sort_order: 0, is_active: active };
}
function sectionOf(html) {
  return html.match(/<section\b[^>]*aria-labelledby="refresh-categories-title"[^>]*>([\s\S]*?)<\/section>/)?.[1] ?? "";
}
function categoryTargets(html, locale) {
  return [...html.matchAll(/\bhref="([^"]+)"/g)]
    .map((match) => new URL(match[1].replace(/&amp;/g, "&"), "https://www.hmtkorea.com"))
    .filter((url) => url.pathname === `/${locale}/products`)
    .map((url) => {
      assert.equal([...url.searchParams.keys()].join(","), "category");
      return url.searchParams.get("category");
    });
}

async function main() {
  const { HomepageRefresh } = load("src/components/store/homepage-refresh.tsx");
  const { locales } = load("src/i18n/routing.ts");
  const { getHomepageRefreshCopy } = load("src/lib/store/homepage-refresh-copy.ts");
  const fixture = { products: [], selectedProducts: [], slides: [], usdKrwRate: 1350, signInToViewPriceLabel: "Approved prices" };
  async function render(locale, categories) {
    activeLocale = locale;
    const priorReads = brandReads;
    const priorImages = imageCategoryRequests.length;
    const html = renderToStaticMarkup(await HomepageRefresh({ ...fixture, locale, categories }));
    assert.equal(brandReads, priorReads + 1, "Only the existing homepage brand read");
    assert.equal(imageCategoryRequests.length, priorImages + 1);
    assert(!imageCategoryRequests.at(-1).some((slug) => ["haircare", "bodycare"].includes(slug)), "Text-only choices must not request more artwork");
    assert.equal([...html.matchAll(/<h1\b/g)].length, 1);
    return sectionOf(html);
  }

  const all = [...mainSlugs, "haircare", "bodycare"].map((slug) => category(slug));
  const english = await render("en", all);
  assert.match(english, /Explore Korean cosmetics by category/);
  assert.equal([...english.matchAll(/class="refresh-category-image"/g)].length, 4);
  assert.equal([...english.matchAll(/class="refresh-assortment-description"/g)].length, 4);
  assert.deepEqual(categoryTargets(english, "en"), [...mainSlugs, "haircare", "bodycare"]);
  assert.match(english, /Hair care wholesale/);
  assert.match(english, /Body care wholesale/);
  assert(!/\/(?:en\/){2}/.test(english));

  const mainOnly = await render("en", mainSlugs.map((slug) => category(slug)));
  assert.deepEqual(categoryTargets(mainOnly, "en"), mainSlugs);
  assert(!mainOnly.includes('class="refresh-assortment-extra"'));
  const oneExtra = await render("en", [...mainSlugs.map((slug) => category(slug)), category("haircare"), category("bodycare", false)]);
  assert.deepEqual(categoryTargets(oneExtra, "en"), [...mainSlugs, "haircare"]);
  const extrasOnly = await render("en", [category("haircare"), category("bodycare")]);
  assert.deepEqual(categoryTargets(extrasOnly, "en"), ["haircare", "bodycare"]);
  assert(!extrasOnly.includes('class="refresh-category-grid"'));
  assert.equal(await render("en", []), "");

  for (const locale of [...locales.filter((value) => value !== "en"), "unknown"]) {
    const other = await render(locale, all);
    assert(!other.includes("refresh-assortment-"), locale);
    assert.equal([...other.matchAll(/class="refresh-category-image"/g)].length, 4, locale);
    assert.deepEqual(categoryTargets(other, locale), mainSlugs, locale);
    assert(other.includes(getHomepageRefreshCopy(locale).categoriesTitle), locale);
  }
  console.log("PASS actual homepage SSR, four image cards, EN assortment guidance, available-only extra category links, canonical query targets and unchanged other locales/reads/artwork");
}
main().catch((error) => { console.error(error); process.exitCode = 1; });
