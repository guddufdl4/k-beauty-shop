import { brandNameToSlug, buildBrandHref } from "@/lib/store/brand-url";
import { findBrandAliasGroup, normalizeBrandKey } from "@/lib/store/products-url";

type AvailableCampaignBrand = { slug: string; displayName: string };

/** Use an existing brand hub only when a campaign has no other filter intent. */
export function resolveCampaignBrandHref(
  href: string,
  availableBrands: readonly AvailableCampaignBrand[],
): string {
  // Leave explicit locale paths, custom routes, fragments and every combined
  // filter untouched. These links have already passed hero-link validation.
  if (/[\u0000-\u001F\u007F]/.test(href)) return href;
  const brandOnly = href.match(/^\/products\?brand=([^&#]+)$/);
  if (!brandOnly) return href;

  let brand: string;
  try {
    brand = decodeURIComponent(brandOnly[1].replace(/\+/g, " "));
  } catch {
    return href;
  }
  if (/[\u0000-\u001F\u007F]/.test(brand)) return href;

  const key = normalizeBrandKey(findBrandAliasGroup(brand)?.canonical ?? brand);
  if (!key) return href;
  const targets = new Set(
    availableBrands
      .filter(
        (entry) =>
          normalizeBrandKey(entry.displayName) === key &&
          entry.slug === brandNameToSlug(entry.displayName),
      )
      .map((entry) => entry.slug),
  );
  if (targets.size !== 1) return href;
  return buildBrandHref([...targets][0]);
}
