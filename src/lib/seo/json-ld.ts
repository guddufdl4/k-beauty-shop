import { routing } from "@/i18n/routing";
import { SEO_BRAND_NAME } from "@/lib/seo/constants";
import {
  PUBLIC_STORE_NAME,
  absoluteLocaleUrl,
  resolveSiteUrl,
} from "@/lib/site-url";
import type { PublicSiteContact } from "@/lib/site-settings";
import {
  VERIFIED_COMPANY_IDENTITY,
  isVerifiedCompanyContact,
} from "@/lib/store/company-verification";

type JsonLd = Record<string, unknown>;

export function organizationJsonLd(
  contact: PublicSiteContact,
  description: string,
  locale?: string,
): JsonLd {
  const siteUrl = resolveSiteUrl();
  const verifiedCompany =
    (locale === "en" || locale === "ko") &&
    siteUrl === "https://www.hmtkorea.com" &&
    isVerifiedCompanyContact(contact);
  const sameAs = [...new Set([
    contact.instagram_url,
    contact.facebook_url,
    ...(verifiedCompany ? [VERIFIED_COMPANY_IDENTITY.sources.companyDirectory] : []),
  ].filter(
    (value): value is string => Boolean(value?.trim()),
  ))];

  const jsonLd: JsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization",
    "@id": `${siteUrl}/#organization`,
    name: contact.store_name?.trim() || PUBLIC_STORE_NAME,
    alternateName: SEO_BRAND_NAME,
    url: siteUrl,
    description,
  };

  if (verifiedCompany) {
    jsonLd.legalName = VERIFIED_COMPANY_IDENTITY.legalNameKo;
    jsonLd.taxID = VERIFIED_COMPANY_IDENTITY.businessRegistration;
    jsonLd.alternateName = [SEO_BRAND_NAME, VERIFIED_COMPANY_IDENTITY.legalNameEn];
    jsonLd.address = { "@type": "PostalAddress", addressCountry: VERIFIED_COMPANY_IDENTITY.countryCode };
  }

  if (contact.public_email) {
    jsonLd.email = contact.public_email;
  }
  if (contact.public_phone) {
    jsonLd.telephone = contact.public_phone;
  }
  if (contact.company_address) {
    jsonLd.address = {
      "@type": "PostalAddress",
      streetAddress: contact.company_address,
      addressCountry: "KR",
    };
  }
  if (sameAs.length > 0) {
    jsonLd.sameAs = sameAs;
  }

  return jsonLd;
}

export function websiteJsonLd(description: string): JsonLd {
  const siteUrl = resolveSiteUrl();
  return {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": `${siteUrl}/#website`,
    name: SEO_BRAND_NAME,
    url: siteUrl,
    description,
    inLanguage: [...routing.locales],
    publisher: {
      "@id": `${siteUrl}/#organization`,
    },
  };
}

export function breadcrumbJsonLd(
  locale: string,
  items: Array<{ name: string; path: string }>,
): JsonLd {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: absoluteLocaleUrl(locale, item.path),
    })),
  };
}

/** Quotation-only catalog pages have no public selling offer or customer ratings. */
export function catalogItemPageJsonLd(input: {
  locale: string;
  name: string;
  brand: string;
  description: string;
  slug: string;
  sku?: string | null;
  barcode?: string | null;
  image?: string | null;
}): JsonLd {
  const url = absoluteLocaleUrl(input.locale, `/products/${input.slug}`);
  const identifiers: JsonLd[] = [];
  const sku = input.sku?.trim();
  if (sku && !/^(none|null|undefined)$/i.test(sku)) {
    identifiers.push({
      "@type": "PropertyValue",
      propertyID: "SKU",
      value: sku,
    });
  }
  const gtin = input.barcode?.trim() ?? "";
  if (/^(?:[0-9]{8}|[0-9]{12}|[0-9]{13}|[0-9]{14})$/.test(gtin)) {
    const digits = [...gtin].map(Number);
    const check = digits.pop();
    const sum = digits
      .reverse()
      .reduce(
        (total, digit, index) => total + digit * (index % 2 === 0 ? 3 : 1),
        0,
      );
    if ((10 - (sum % 10)) % 10 === check) {
      identifiers.push({
        "@type": "PropertyValue",
        propertyID: `GTIN-${gtin.length}`,
        value: gtin,
      });
    }
  }
  let image: string | undefined;
  if (input.image?.trim()) {
    try {
      const candidate = new URL(input.image.trim(), resolveSiteUrl());
      if (candidate.protocol === "https:" || candidate.protocol === "http:")
        image = candidate.href;
    } catch {
      /* Omit malformed catalog artwork. */
    }
  }

  return {
    "@context": "https://schema.org",
    "@type": "ItemPage",
    "@id": `${url}#webpage`,
    name: input.name,
    description: input.description,
    url,
    inLanguage: input.locale,
    isPartOf: { "@id": `${resolveSiteUrl()}/#website` },
    publisher: { "@id": `${resolveSiteUrl()}/#organization` },
    ...(input.brand.trim()
      ? { about: { "@type": "Brand", name: input.brand.trim() } }
      : {}),
    ...(image
      ? {
          primaryImageOfPage: {
            "@type": "ImageObject",
            url: image,
            contentUrl: image,
          },
        }
      : {}),
    mainEntity: {
      "@type": "Thing",
      "@id": `${url}#catalog-item`,
      name: input.name,
      description: input.description,
      url,
      ...(image ? { image } : {}),
      ...(identifiers.length ? { identifier: identifiers } : {}),
    },
  };
}
