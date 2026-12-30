import { notFound } from "next/navigation";
import { isStorefrontNavSlug } from "@/lib/store/category-taxonomy";
import curatedBestSellers from "@/data/curated-best-sellers.json";
import type { Metadata } from "next";
import { getTranslations, getLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { buildStorefrontMetadata } from "@/lib/seo/metadata";
import { ProductCard } from "@/components/store/product-card";
import { EmptyState } from "@/components/store/empty-state";
import { ProductCatalogSidebar } from "@/components/store/products-sidebar-search";
import { ProductsPagination } from "@/components/store/products-pagination";
import { RelatedSearchTerms } from "@/components/store/related-search-terms";
import { CatalogSeoCopy } from "@/components/store/catalog-seo-copy";
import { CategoryLandingSeo } from "@/components/store/category-landing-seo";
import { JsonLd } from "@/components/store/json-ld";
import { getDisplayBrandName } from "@/lib/store/products-url";
import { getMoqBadgeKey, parseProductListSort } from "@/lib/store/products-url";
import { brandNameToSlug, buildBrandHref } from "@/lib/store/brand-url";
import { getLocalizedCategoryName, localizeCategories } from "@/lib/store/localized-category";
import { localizeStorefrontProducts } from "@/lib/store/localized-product-name";
import { getUsdKrwRate } from "@/lib/currency-rate";
import {
  getStorefrontCategories,
  getCategories,
  getProducts,
  getProductBrands,
  STOREFRONT_PRODUCTS_PAGE_SIZE,
} from "@/lib/supabase/products";
import { resolveStorefrontAudience } from "@/lib/store/product-visibility";
import { breadcrumbJsonLd } from "@/lib/seo/json-ld";
import {
  getCategorySeo,
  getProductsIndexSeo,
} from "@/lib/seo/catalog-copy";
import { NOINDEX_FOLLOW } from "@/lib/seo/constants";
import {
  ENGLISH_BUYER_RESOURCES,
  showEnglishCatalogBuyerResources,
} from "@/lib/seo/english-buyer-resources";
import { buildProductsHref } from "@/lib/store/products-url";
import type { AppLocale } from "@/i18n/routing";

export const revalidate = 60;
const countAvailableForPage = (meta: {countAvailable?: boolean; error?: string | null}) => !meta.error && meta.countAvailable !== false;

type ProductsPageProps = {
  searchParams: Promise<{
    category?: string;
    brand?: string;
    q?: string;
    page?: string;
    sort?: string;
  }>;
};

export async function generateMetadata({ searchParams }: ProductsPageProps): Promise<Metadata> {
  const locale = (await getLocale()) as AppLocale;
  const { category, brand, q, page, sort } = await searchParams;
  const searchTerm = q?.trim();
  const brandFilter = brand?.trim();
  const categorySlug = category?.trim();
  const sortKey = parseProductListSort(sort);
  const currentPage = Math.max(1, Number.parseInt(page ?? "1", 10) || 1);
  const indexSeo = getProductsIndexSeo(locale);
  const categoryData = categorySlug ? await getCategories() : null;
  if (categoryData && !categoryData.meta.error && !isStorefrontNavSlug(categorySlug!) && !categoryData.categories.some(item => item.slug === categorySlug)) notFound();

  if (searchTerm) {
    return buildStorefrontMetadata({
      locale,
      path: "/products",
      title: indexSeo.title,
      description: indexSeo.description,
      robots: NOINDEX_FOLLOW,
    });
  }

  if (brandFilter) {
    const brandSlug = brandNameToSlug(brandFilter);
    return buildStorefrontMetadata({
      locale,
      path: "/products",
      canonicalPath: brandSlug ? buildBrandHref(brandSlug) : "/products",
      title: `${getDisplayBrandName(brandFilter)} Wholesale`,
      description: indexSeo.description,
      robots: NOINDEX_FOLLOW,
    });
  }

  if (sortKey && !categorySlug) {
    return buildStorefrontMetadata({
      locale,
      path: "/products",
      title: indexSeo.title,
      description: indexSeo.description,
      robots: NOINDEX_FOLLOW,
    });
  }

  if (categorySlug) {
    const { categories } = categoryData!;
    const { totalCount, meta: countMeta } = await getProducts({categorySlug, limit: 1, page: 1, requireRealImage: true, audience: "guest"});
    if (!countMeta.error && countMeta.countAvailable !== false && totalCount > 0 && currentPage > Math.ceil(totalCount / STOREFRONT_PRODUCTS_PAGE_SIZE)) notFound();
    const activeCategory = categories.find((item) => item.slug === categorySlug);
    const fallbackName = activeCategory
      ? getLocalizedCategoryName(activeCategory, locale)
      : categorySlug;
    const categorySeo = getCategorySeo(categorySlug, locale, fallbackName);
    const canonicalPath = buildProductsHref({
      category: categorySlug,
      page: currentPage > 1 ? currentPage : undefined,
    });
    return buildStorefrontMetadata({
      locale,
      path: canonicalPath,
      title: categorySeo.title,
      description: categorySeo.description,
      robots: sortKey || (!countMeta.error && countMeta.countAvailable !== false && totalCount === 0) ? NOINDEX_FOLLOW : undefined,
    });
  }

  const canonicalPath = buildProductsHref({
    page: currentPage > 1 ? currentPage : undefined,
  });
  return buildStorefrontMetadata({
    locale,
    path: canonicalPath,
    title: indexSeo.title,
    description: indexSeo.description,
  });
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const [
    { category: categorySlug, brand: brandQuery, q: searchQuery, page: pageQuery, sort: sortQuery },
    t,
    locale,
    usdKrwRate,
  ] = await Promise.all([searchParams, getTranslations("products"), getLocale(), getUsdKrwRate()]);

  const searchTerm = searchQuery?.trim() || undefined;
  const brandFilter = brandQuery?.trim() || undefined;
  const sort = parseProductListSort(sortQuery);
  const currentPage = Math.max(1, Number.parseInt(pageQuery ?? "1", 10) || 1);
  const audience = await resolveStorefrontAudience();

  const [{ products: fetchedProducts, totalCount, meta }, { categories }, { brands }] = await Promise.all([
    getProducts({
      categorySlug,
      brand: brandFilter,
      brandExact: Boolean(brandFilter),
      search: searchTerm,
      sort,
      limit: STOREFRONT_PRODUCTS_PAGE_SIZE,
      page: currentPage,
      requireRealImage: true,
      audience,
    }),
    getStorefrontCategories(),
    getProductBrands(),
  ]);

  if (categorySlug && !isStorefrontNavSlug(categorySlug)) {
    const allCategories = await getCategories();
    if (!allCategories.meta.error && !allCategories.categories.some(item => item.slug === categorySlug)) notFound();
  }
  if (countAvailableForPage(meta) && totalCount > 0 && currentPage > Math.ceil(totalCount / STOREFRONT_PRODUCTS_PAGE_SIZE)) notFound();

  const products = localizeStorefrontProducts(fetchedProducts, locale);

  const countAvailable = meta.countAvailable !== false;
  const totalPages = countAvailable
    ? Math.max(1, Math.ceil(totalCount / STOREFRONT_PRODUCTS_PAGE_SIZE))
    : Math.max(1, currentPage);
  const paginationPage = Math.min(currentPage, totalPages);
  const pageStart =
    products.length === 0
      ? 0
      : (currentPage - 1) * STOREFRONT_PRODUCTS_PAGE_SIZE + 1;
  const pageEnd =
    products.length === 0 ? 0 : pageStart + products.length - 1;

  const activeCategory = categorySlug
    ? categories.find((c) => c.slug === categorySlug)
    : null;

  const listHrefOptions = { category: categorySlug, brand: brandFilter, q: searchTerm, sort };

  const categorySeo =
    !brandFilter && !searchTerm && categorySlug
      ? getCategorySeo(
          categorySlug,
          locale as AppLocale,
          activeCategory ? getLocalizedCategoryName(activeCategory, locale) : categorySlug,
        )
      : null;
  const indexSeo = getProductsIndexSeo(locale as AppLocale);

  const pageTitle = brandFilter
    ? getDisplayBrandName(brandFilter)
    : searchTerm
      ? `"${searchTerm}"`
      : categorySeo
        ? categorySeo.h1
        : sort === "sale"
          ? t("sortSale")
          : sort === "trending"
            ? t("sortTrending")
            : sort === "latest"
              ? t("sortLatest")
              : indexSeo.h1;

  const localizedCategories = localizeCategories(categories, locale);
  const showSidebar = true;
  const relatedBrandLinks = categorySeo
    ? [...new Set(products.map((product) => product.brand).filter(Boolean))]
        .slice(0, 8)
        .map((brand) => ({
          href: buildBrandHref(brandNameToSlug(brand)),
          label: getDisplayBrandName(brand),
        }))
    : [];
  const categoryBodyParagraphs = categorySeo
    ? categorySeo.body.split("\n\n").map((paragraph) => paragraph.trim()).filter(Boolean)
    : [];
  const categoryIntro = categoryBodyParagraphs[0] ?? "";
  const categoryFollowUpParagraphs = categoryBodyParagraphs.slice(1);
  const showCategoryLandingSeo = Boolean(categorySeo && paginationPage === 1);
  const showBuyerResources = showEnglishCatalogBuyerResources({
    locale,
    page: currentPage,
    category: categorySlug,
    search: searchTerm,
    brand: brandFilter,
    sort: sortQuery,
    totalCount,
    countAvailable: meta.countAvailable,
    error: meta.error,
  });

  return (
    <main className="catalog-results-page mx-auto w-full max-w-7xl flex-1 px-4 py-4 sm:px-6 sm:py-10">
      {categorySeo && categorySlug ? (
        <JsonLd
          data={breadcrumbJsonLd(locale, [
            { name: "Home", path: "/" },
            { name: categorySeo.h1, path: buildProductsHref({ category: categorySlug }) },
          ])}
        />
      ) : null}
      <div className={`flex flex-col gap-8 ${showSidebar ? "lg:flex-row lg:gap-10" : ""}`}>
        {showSidebar ? (
          <ProductCatalogSidebar
            categories={localizedCategories}
            brands={brands}
            activeCategorySlug={categorySlug}
            searchQuery={searchTerm}
            brandFilter={brandFilter}
            sort={sort}
          />
        ) : null}

        <div className="min-w-0 flex-1">
          <header className="catalog-results-header mb-4 border-b border-zinc-200 pb-3 sm:mb-8">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-baseline sm:justify-between">
              <div>
                {!brandFilter && !searchTerm && !activeCategory && sort ? (
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {t("catalog")}
                  </p>
                ) : brandFilter ? (
                  <p className="text-xs font-semibold uppercase tracking-widest text-accent">
                    {t("brandCatalog")}
                  </p>
                ) : null}
                <h1 className="text-2xl font-bold tracking-tight text-zinc-900 sm:text-3xl">
                  {pageTitle}
                </h1>
                {!searchTerm ? (
                  <Link
                    href="/brands"
                    className="mt-2 inline-flex text-sm font-medium text-accent hover:underline"
                  >
                    {getDisplayBrandName(brandFilter || "") || t("brandCatalog")}
                  </Link>
                ) : null}
              </div>
              {countAvailable ? (
                <p className="shrink-0 text-sm font-medium text-zinc-600 sm:text-base">
                  {t("productCount", { count: totalCount })}
                  {totalCount > 0 && products.length > 0 ? (
                    <span className="font-normal text-zinc-400">
                      {" "}
                      · {pageStart.toLocaleString(locale)}–
                      {pageEnd.toLocaleString(locale)}
                    </span>
                  ) : null}
                </p>
              ) : null}
            </div>

            {brandFilter || categorySlug ? <div className="mt-4 flex flex-wrap gap-2">
              {categorySlug ? <Link prefetch={false} href={buildProductsHref({ brand: brandFilter, q: searchTerm, sort })} className="rounded-full bg-pink-50 px-3 py-2 text-sm text-accent">{activeCategory ? getLocalizedCategoryName(activeCategory, locale) : categorySlug} ×</Link> : null}
              {brandFilter ? <Link prefetch={false} href={buildProductsHref({ category: categorySlug, q: searchTerm, sort })} className="rounded-full bg-pink-50 px-3 py-2 text-sm text-accent">{getDisplayBrandName(brandFilter)} ×</Link> : null}
              <Link prefetch={false} href={buildProductsHref({ q: searchTerm, sort })} className="px-3 py-2 text-sm text-zinc-500 underline">{t("all")}</Link>
            </div> : null}
            {!meta.configured ? (
              <p className="mt-4 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-800">
                {t("sampleData")}
              </p>
            ) : null}
          </header>

          {searchTerm && totalCount === 0 ? (
            <RelatedSearchTerms query={searchTerm} />
          ) : null}

          {(sort === "trending" || !sort) && !searchTerm ? <p className="mb-5 text-xs leading-relaxed text-zinc-500">{t("bestsellerBasis")} · {curatedBestSellers.sources.map((source, index) => <span key={source.id}>{index > 0 ? " / " : ""}<a href={source.url} target="_blank" rel="noreferrer" className="underline">{source.name}</a></span>)} · {curatedBestSellers.checked}</p> : null}

          {showCategoryLandingSeo && categorySeo ? (
            <CategoryLandingSeo
              intro={categoryIntro}
              brandsLabel={t("brandsInCategory")}
              brands={relatedBrandLinks}
              needQuoteLabel={t("needCategoryQuote", { category: categorySeo.h1 })}
              requestQuoteLabel={t("requestQuote")}
            />
          ) : null}

          {products.length === 0 ? (
            <EmptyState
              title={t("emptyTitle")}
              description={meta.configured ? t("emptyConfigured") : t("emptyUnconfigured")}
            >
              {brandFilter ? (
                <Link
                  href="/brands"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  {t("backToBrands")}
                </Link>
              ) : (
                <Link
                  href="/categories"
                  className="text-sm font-medium text-accent hover:underline"
                >
                  {t("backToCategories")}
                </Link>
              )}
            </EmptyState>
          ) : (
            <>
              <div className="store-product-grid grid grid-cols-2 gap-3 gap-y-8 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                {products.map((product) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    locale={locale}
                    usdKrwRate={usdKrwRate}
                    moqBadge={t(getMoqBadgeKey(product), { count: product.moq })}
                    signInToViewPriceLabel={t("signInToViewPrice")}
                  />
                ))}
              </div>

              {countAvailable && totalPages > 1 ? (
                <ProductsPagination
                  currentPage={paginationPage}
                  totalPages={totalPages}
                  listHrefOptions={listHrefOptions}
                />
              ) : null}
            </>
          )}

          {showBuyerResources ? (
            <CatalogSeoCopy
              heading={ENGLISH_BUYER_RESOURCES.heading}
              paragraphs={[
                ...categoryFollowUpParagraphs,
                ENGLISH_BUYER_RESOURCES.paragraph,
              ]}
              links={[
                ENGLISH_BUYER_RESOURCES.homeLink,
                ENGLISH_BUYER_RESOURCES.guideLink,
              ]}
            />
          ) : showCategoryLandingSeo && categoryFollowUpParagraphs.length > 0 ? (
            <CatalogSeoCopy
              paragraphs={categoryFollowUpParagraphs}
              links={[
                { href: "/brands", label: t("chooseBrandFirst") },
                { href: "/products", label: t("allProducts") },
              ]}
            />
          ) : null}
        </div>
      </div>
    </main>
  );
}
