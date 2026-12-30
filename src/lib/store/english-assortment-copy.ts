type EnglishAssortmentCopy = {
  title: string;
  intro: string;
  directoryLink: string;
  descriptions: Readonly<Record<string, string>>;
  additionalLabel: string;
  additionalLinks: Readonly<Record<string, string>>;
};

const ENGLISH_ASSORTMENT_COPY: EnglishAssortmentCopy = {
  title: "Explore Korean cosmetics by category",
  intro:
    "Choose product types for your retail or distribution assortment. Compare each item's size, shade or pack format and MOQ before adding quantities to your quote.",
  directoryLink: "Browse all wholesale categories",
  descriptions: {
    skincare: "Toners, serums, ampoules, creams and cleansers.",
    makeup: "Base, lip, eye and cheek products. Check the exact shade.",
    "mask-pack": "Sheet masks, sleeping masks and wash-off packs.",
    suncare: "Sunscreen, sun sticks and after-sun formats.",
  },
  additionalLabel: "More categories",
  additionalLinks: {
    haircare: "Hair care wholesale",
    bodycare: "Body care wholesale",
  },
};

/** Reviewed English catalog guidance; other homepages retain their own copy. */
export function getEnglishAssortmentCopy(
  locale: string,
): EnglishAssortmentCopy | null {
  return locale === "en" ? ENGLISH_ASSORTMENT_COPY : null;
}
