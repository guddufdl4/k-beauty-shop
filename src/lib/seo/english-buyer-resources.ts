import { isStorefrontNavSlug } from "@/lib/store/category-taxonomy";

type BuyerResourcePage = {
  locale: string;
  page: number;
  category?: string;
  totalCount: number;
  countAvailable?: boolean;
  error?: string | null;
};

function isUsefulFirstPage(input: BuyerResourcePage): boolean {
  return (
    input.locale === "en" &&
    input.page === 1 &&
    !input.error &&
    !(input.countAvailable !== false && input.totalCount === 0)
  );
}

export function showEnglishCatalogBuyerResources(
  input: BuyerResourcePage & {
    search?: string;
    brand?: string;
    sort?: string;
  },
): boolean {
  return (
    isUsefulFirstPage(input) &&
    !input.search?.trim() &&
    !input.brand?.trim() &&
    !input.sort?.trim() &&
    (!input.category || isStorefrontNavSlug(input.category))
  );
}

export function showEnglishBrandBuyerResources(
  input: BuyerResourcePage,
): boolean {
  return isUsefulFirstPage(input) && !input.category?.trim();
}

export const ENGLISH_BUYER_RESOURCES = {
  heading: "Planning a wholesale order?",
  paragraph:
    "New to HMT? Review account approval, order minimums and the quotation process before building your selection.",
  homeLink: { href: "/", label: "Korean cosmetics wholesale at HMT KOREA" },
  guideLink: { href: "/order-guide", label: "Prepare your wholesale order" },
};
