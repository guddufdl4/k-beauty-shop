import Image, { getImageProps } from "next/image";
import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getHomepageRefreshCopy } from "@/lib/store/homepage-refresh-copy";
import { getEnglishAssortmentCopy } from "@/lib/store/english-assortment-copy";
import { resolveCampaignBrandHref } from "@/lib/store/campaign-brand-href";
import { getNavBrandGroups } from "@/lib/supabase/brand-hub";
import { buildProductsHref } from "@/lib/store/products-url";
import {
  getLocalizedCategoryName,
  pickStorefrontNavCategories,
} from "@/lib/store/localized-category";
import {
  getCategoryPlaceholderUrl,
  resolveHomeCategoryImageUrls,
} from "@/lib/product-images";
import { HomeCampaignProduct } from "./home-campaign-product";
import {
  HomepageBuyerEssentials,
  HomepageBuyerQuestions,
} from "./homepage-buyer-guide";
import { HomepageCompanyEvidence } from "./homepage-company-evidence";
import type { Category, StorefrontProduct } from "@/lib/supabase/products";
import type { HeroBannerSlide } from "./hero-banner-slider";
import "./homepage-refresh.css";

type Props = {
  locale: string;
  products: StorefrontProduct[];
  selectedProducts: StorefrontProduct[];
  categories: Category[];
  slides: HeroBannerSlide[];
  usdKrwRate: number;
  signInToViewPriceLabel: string;
};

function Arrow({ diagonal = false }: { diagonal?: boolean }) {
  return (
    <span className="refresh-arrow" aria-hidden="true">
      {diagonal ? "↗" : "→"}
    </span>
  );
}

function CampaignArtwork({
  slide,
  primary = false,
  className,
  sizes,
}: {
  slide?: HeroBannerSlide;
  primary?: boolean;
  className: string;
  sizes: string;
}) {
  const src = slide?.src || "/campaigns/october-2026-v2/skin1004.webp";
  const alt = slide?.copy?.badge || slide?.brandLabel || "HMT KOREA";
  if (!slide?.mobileSrc)
    return (
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        preload={primary}
        className={className}
      />
    );
  const common = {
    alt,
    fill: true,
    sizes,
    className,
    loading: primary ? ("eager" as const) : ("lazy" as const),
    fetchPriority: primary ? ("high" as const) : ("auto" as const),
  };
  const desktop = getImageProps({ ...common, src }).props;
  const mobile = getImageProps({ ...common, src: slide.mobileSrc }).props;
  return (
    <picture>
      <source media="(max-width: 760px)" srcSet={mobile.srcSet} sizes={sizes} />
      <img {...desktop} alt={alt} />
    </picture>
  );
}

export async function HomepageRefresh({
  locale,
  products,
  selectedProducts,
  categories,
  slides,
  usdKrwRate,
  signInToViewPriceLabel,
}: Props) {
  const copy = getHomepageRefreshCopy(locale);
  const assortment = getEnglishAssortmentCopy(locale);
  const [brandGroups, trust] = await Promise.all([
    getNavBrandGroups(),
    getTranslations("home.trust"),
  ]);
  const brands = brandGroups.featured.slice(0, 12);
  const campaignBrands = [...brandGroups.featured, ...(brandGroups.more ?? [])];
  const campaigns = slides
    .filter((slide) => slide.src)
    .map((slide) => ({
      ...slide,
      href: resolveCampaignBrandHref(slide.href, campaignBrands),
    }));
  const lead = campaigns[0];
  const leadBrand = lead?.copy?.badge || lead?.brandLabel || "HMT KOREA";
  const navCategories = pickStorefrontNavCategories(categories);
  const categoryItems = navCategories.filter(
    (category) =>
      ["skincare", "suncare", "makeup", "mask-pack"].includes(category.slug),
  );
  const additionalCategories = assortment
    ? navCategories.filter(
        (category) =>
          category.is_active &&
          (category.slug === "haircare" || category.slug === "bodycare"),
      )
    : [];
  const categoryImages = resolveHomeCategoryImageUrls(
    products,
    categories,
    categoryItems.map((category) => category.slug),
  );

  return (
    <main className="refresh-home">
      <section
        className="refresh-hero refresh-container"
        aria-labelledby="refresh-hero-title"
      >
        <div className="refresh-hero-copy">
          <p className="refresh-eyebrow">
            <span className="refresh-live-dot" />
            {copy.eyebrow}
          </p>
          <h1
            id="refresh-hero-title"
            className={
              locale === "en" || locale === "ko"
                ? "refresh-wholesale-title"
                : undefined
            }
          >
            <span>{copy.heroLine1}</span>
            {" "}
            <em>{copy.heroLine2}</em>
          </h1>
          <p className="refresh-hero-description">{copy.heroDescription}</p>
          <div className="refresh-actions">
            <Link
              href="/products"
              className="refresh-button refresh-button-dark"
            >
              {copy.exploreCatalog}
              <Arrow diagonal />
            </Link>
            <Link href="/wholesale-inquiry" className="refresh-text-link">
              {copy.wholesaleInquiry}
              <Arrow />
            </Link>
          </div>
          <div className="refresh-hero-footnote">
            <span>HMT KOREA</span>
            <span>KOREAN COSMETICS · B2B WHOLESALE</span>
          </div>
        </div>
        <div className="refresh-hero-art">
          <div className="refresh-art-marker" aria-hidden="true">
            ✳
          </div>
          <Link
            href={lead?.href || "/products"}
            className="refresh-hero-image"
            prefetch={false}
          >
            <CampaignArtwork
              slide={lead}
              primary
              sizes="(max-width: 760px) 180vw, 150vw"
              className="refresh-art-image"
            />
            <div className="refresh-image-caption">
              <div>
                <span>{copy.brandLabel}</span>
                <strong>{leadBrand}</strong>
              </div>
              <span className="refresh-round-arrow" aria-hidden="true">
                ↗
              </span>
            </div>
          </Link>
          <div className="refresh-art-bottom" aria-hidden="true">
            <span>THE K-BEAUTY EDIT</span>
            <span>SELECTED IN KOREA ↗</span>
          </div>
        </div>
      </section>

      <HomepageBuyerEssentials locale={locale} />

      <section className="refresh-trust" aria-label={copy.eyebrow}>
        <div className="refresh-container">
          {(["authenticProducts", "flexibleMoq", "b2bSupport"] as const).map(
            (key, index) => (
              <div key={key}>
                <span className="refresh-trust-number">0{index + 1}</span>
                <div>
                  <strong>{trust(`${key}.title`)}</strong>
                  <p>{trust(`${key}.description`)}</p>
                </div>
                <span className="refresh-trust-plus" aria-hidden="true">
                  +
                </span>
              </div>
            ),
          )}
        </div>
      </section>

      {brands.length > 0 && (
        <section
          className="refresh-brands refresh-container"
          aria-labelledby="refresh-brands-title"
        >
          <div className="refresh-section-heading">
            <div>
              <p className="refresh-eyebrow">{copy.brandLabel}</p>
              <h2 id="refresh-brands-title">{copy.brandTitle}</h2>
            </div>
            <Link href="/brands" className="refresh-text-link">
              {copy.allBrands}
              <Arrow diagonal />
            </Link>
          </div>
          <p className="refresh-section-description">{copy.brandDescription}</p>
          <div className="refresh-brand-grid">
            {brands.map((brand) => (
              <Link
                prefetch={false}
                href={`/brands/${brand.slug}`}
                key={brand.slug}
                aria-label={brand.displayName}
              >
                {brand.logoUrl ? (
                  <Image
                    src={brand.logoUrl}
                    alt={brand.displayName}
                    width={180}
                    height={64}
                    sizes="(max-width: 600px) 28vw, 160px"
                    className="refresh-brand-logo"
                  />
                ) : (
                  <span>{brand.displayName}</span>
                )}
                <Arrow diagonal />
              </Link>
            ))}
          </div>
        </section>
      )}

      <section
        className="refresh-selection"
        aria-labelledby="refresh-selection-title"
      >
        <div className="refresh-container">
          <div className="refresh-section-heading">
            <div>
              <p className="refresh-eyebrow">{copy.editLabel}</p>
              <h2 id="refresh-selection-title">{copy.editTitle}</h2>
            </div>
            <Link
              href={buildProductsHref({ sort: "trending" })}
              className="refresh-text-link"
            >
              {copy.allProducts}
              <Arrow diagonal />
            </Link>
          </div>
          {selectedProducts.length > 0 ? (
            <div className="refresh-product-grid">
              {selectedProducts.map((product) => (
                <HomeCampaignProduct
                  key={product.id}
                  product={product}
                  locale={locale}
                  usdKrwRate={usdKrwRate}
                  signInToViewPriceLabel={signInToViewPriceLabel}
                />
              ))}
            </div>
          ) : (
            <p className="refresh-empty">{copy.productEmpty}</p>
          )}
        </div>
      </section>

      {campaigns.length > 1 && (
        <section
          className="refresh-campaigns refresh-container"
          data-count={campaigns.length - 1}
          aria-label={copy.brandLabel}
        >
          {campaigns.slice(1).map((slide, index) => (
            <Link
              key={slide.id}
              prefetch={false}
              href={slide.href}
              className="refresh-campaign-card"
            >
              <CampaignArtwork
                slide={slide}
                sizes="(max-width: 760px) 100vw, 40vw"
                className="refresh-campaign-image"
              />
              <div className="refresh-campaign-caption">
                <span className="refresh-campaign-index">
                  0{index + 2} / THE BRAND EDIT
                </span>
                <h2>{slide.copy?.badge || slide.brandLabel}</h2>
                <span className="refresh-text-link">
                  {copy.exploreCatalog}
                  <Arrow diagonal />
                </span>
              </div>
            </Link>
          ))}
        </section>
      )}

      {(categoryItems.length > 0 || additionalCategories.length > 0) && (
        <section
          className="refresh-categories refresh-container"
          aria-labelledby="refresh-categories-title"
        >
          <div className="refresh-section-heading">
            <div>
              <p className="refresh-eyebrow">{copy.categoriesLabel}</p>
              <h2 id="refresh-categories-title">
                {assortment?.title ?? copy.categoriesTitle}
              </h2>
            </div>
            <Link
              href="/categories"
              className="refresh-circle-link"
              aria-label={assortment?.directoryLink ?? copy.categoriesTitle}
            >
              <Arrow diagonal />
            </Link>
          </div>
          {assortment ? (
            <p className="refresh-assortment-intro">{assortment.intro}</p>
          ) : null}
          {categoryItems.length > 0 ? (
            <div className="refresh-category-grid">
              {categoryItems.map((category, index) => (
                <Link
                  key={category.id}
                  prefetch={false}
                  href={buildProductsHref({ category: category.slug })}
                  className={`refresh-category refresh-category-${index}`}
                >
                  <div className="refresh-category-top">
                    <span>0{index + 1}</span>
                    <Arrow diagonal />
                  </div>
                  <div className="refresh-category-image">
                    <Image
                      src={
                        categoryImages[category.slug] ||
                        getCategoryPlaceholderUrl(category.slug)
                      }
                      alt=""
                      fill
                      sizes="(max-width: 600px) 45vw, 22vw"
                      className="object-contain"
                    />
                  </div>
                  <h3>{getLocalizedCategoryName(category, locale)}</h3>
                  {assortment?.descriptions[category.slug] ? (
                    <p className="refresh-assortment-description">
                      {assortment.descriptions[category.slug]}
                    </p>
                  ) : null}
                </Link>
              ))}
            </div>
          ) : null}
          {assortment && additionalCategories.length > 0 ? (
            <nav
              className="refresh-assortment-extra"
              aria-label={assortment.additionalLabel}
            >
              <span>{assortment.additionalLabel}</span>
              <ul>
                {additionalCategories.map((category) => (
                  <li key={category.id}>
                    <Link
                      prefetch={false}
                      href={buildProductsHref({ category: category.slug })}
                    >
                      {assortment.additionalLinks[category.slug]}
                      <Arrow diagonal />
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          ) : null}
        </section>
      )}

      <section
        className="refresh-operations"
        aria-labelledby="refresh-operations-title"
      >
        <div className="refresh-container refresh-operations-grid">
          <div className="refresh-operations-photo">
            <Image
              src="/company/warehouse-aisle.webp"
              alt={copy.operationsTitle}
              fill
              sizes="(max-width: 760px) 100vw, 48vw"
              className="object-cover"
            />
            <div className="refresh-photo-label">HMT KOREA / OPERATIONS</div>
          </div>
          <div className="refresh-operations-copy">
            <p className="refresh-eyebrow">{copy.operationsLabel}</p>
            <h2 id="refresh-operations-title">{copy.operationsTitle}</h2>
            <p>{copy.operationsDescription}</p>
            <Link href="/about" className="refresh-text-link">
              {copy.operationsLink}
              <Arrow diagonal />
            </Link>
            <HomepageCompanyEvidence locale={locale} />
            <div className="refresh-operations-signature" aria-hidden="true">
              From Korea,
              <br />
              <em>with purpose.</em>
              <span>HMT</span>
            </div>
          </div>
        </div>
      </section>

      <section
        className="refresh-process refresh-container"
        aria-labelledby="refresh-process-title"
      >
        <div className="refresh-section-heading">
          <div>
            <p className="refresh-eyebrow">{copy.processLabel}</p>
            <h2 id="refresh-process-title">{copy.processTitle}</h2>
          </div>
          <Link
            href="/order-guide"
            className="refresh-circle-link"
            aria-label={copy.processTitle}
          >
            <Arrow diagonal />
          </Link>
        </div>
        <ol className="refresh-steps">
          {copy.steps.map((step, index) => (
            <li key={step.title}>
              <span className="refresh-step-number">0{index + 1}</span>
              <h3>{step.title}</h3>
              <p>{step.description}</p>
              <Arrow />
            </li>
          ))}
        </ol>
      </section>

      <HomepageBuyerQuestions locale={locale} />

      <section className="refresh-final" aria-labelledby="refresh-final-title">
        <div className="refresh-container">
          <div>
            <p className="refresh-eyebrow">{copy.finalLabel}</p>
            <h2 id="refresh-final-title">{copy.finalTitle}</h2>
            <p className="refresh-final-description">{copy.finalDescription}</p>
          </div>
          <div className="refresh-final-actions">
            <Link
              href="/products"
              className="refresh-button refresh-button-white"
            >
              {copy.getStarted}
              <Arrow diagonal />
            </Link>
            <Link href="/faq" className="refresh-text-link">
              {copy.faqLink}
              <Arrow />
            </Link>
          </div>
          <span className="refresh-final-star" aria-hidden="true">
            ✳
          </span>
        </div>
      </section>
    </main>
  );
}
