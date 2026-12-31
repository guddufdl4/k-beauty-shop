import { supportInquiryCopy } from "@/lib/support-inquiry-copy";
import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import type { PublicSiteContact } from "@/lib/site-settings";
import { ViewModeToggle } from "./view-mode";
import { resolveSiteUrl } from "@/lib/site-url";
import { VERIFIED_COMPANY_IDENTITY, isVerifiedCompanyContact } from "@/lib/store/company-verification";

type Props = PublicSiteContact;

function isValidExternalUrl(value: string | null | undefined): value is string {
  if (!value?.trim()) {
    return false;
  }

  try {
    const url = new URL(value.trim());
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
}

function whatsAppHref(value: string): string {
  const digits = value.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : `https://wa.me/`;
}

export async function StoreFooter({
  store_name,
  public_email,
  public_phone,
  public_whatsapp,
  company_address,
  business_hours,
  avg_lead_time,
  company_registration,
  instagram_url,
  facebook_url,
}: Props) {
  const t = await getTranslations("footer");
  const locale = await getLocale();
  const support = supportInquiryCopy(locale);
  const design = await getTranslations("supportDesign");
  const brand = store_name?.trim() || "HMT Korea";
  const acronym = brand.replace(/\s+/g, "").toUpperCase();
  const showInstagram = isValidExternalUrl(instagram_url);
  const showFacebook = isValidExternalUrl(facebook_url);
  const showWhatsApp = Boolean(public_whatsapp?.trim());
  const verifiedCompany =
    (locale === "en" || locale === "ko") &&
    resolveSiteUrl() === "https://www.hmtkorea.com" &&
    isVerifiedCompanyContact({ store_name, company_registration });
  const registration = verifiedCompany ? VERIFIED_COMPANY_IDENTITY.businessRegistration : company_registration;

  return (
    <footer className="store-footer border-t border-zinc-200 bg-white">
      <div className="home-compact-footer"><div><Link href="/"><strong><span>HMT</span> KOREA</strong></Link><p>K-Beauty Wholesale</p></div><nav aria-label="Footer"><Link href="/about">{t("about")}</Link><Link href="/contact">{t("contact")}</Link><Link href="/terms">{t("terms")}</Link><Link href="/privacy">{t("privacy")}</Link></nav><p>{t("copyright",{brand})}</p></div>
      <div className="mx-auto max-w-7xl px-4 pt-10 sm:px-6">
        <div className="flex flex-col gap-5 rounded-2xl border border-violet-100 bg-gradient-to-r from-violet-50 to-rose-50 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <div><p className="text-xl font-semibold tracking-tight text-zinc-950">{design("footerTitle")}</p><p className="mt-2 text-sm leading-6 text-zinc-600">{design("footerBody")}</p></div>
          <div className="flex flex-wrap gap-3">
          <Link prefetch={false} href="/contact#inquiry" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full border border-violet-200 bg-white px-6 text-sm font-semibold text-violet-700 hover:bg-violet-50">{support.cta}</Link>
          <Link prefetch={false} href="/products" className="inline-flex min-h-11 shrink-0 items-center justify-center rounded-full bg-accent px-6 text-sm font-semibold text-white hover:bg-accent-hover">{design("footerCta")}<span aria-hidden className="ml-3">↗</span></Link>
          </div>
        </div>
      </div>
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 py-10 sm:grid-cols-2 sm:gap-10 sm:px-6 sm:py-12 lg:grid-cols-4">
        <div>
          <div className="mb-4 inline-flex flex-col gap-1">
            <span className="text-lg font-semibold tracking-[0.2em] sm:text-xl">
              <span className="text-accent">{acronym.charAt(0)}</span>
              <span className="text-zinc-900">{acronym.slice(1)}</span>
            </span>
            <span className="h-px w-10 bg-gradient-to-r from-accent via-accent/50 to-transparent" aria-hidden />
          </div>
          <p className="text-sm leading-relaxed text-zinc-500">{t("description")}</p>
          {verifiedCompany ? (
            <div className="mt-3 space-y-1 text-sm leading-relaxed text-zinc-600">
              <p>{locale === "en" ? "Operated by" : "운영사"} {VERIFIED_COMPANY_IDENTITY.legalNameEn}</p>
              <p>{VERIFIED_COMPANY_IDENTITY.legalNameKo}</p>
              <Link prefetch={false} href="/about#company-verification" className="inline-block py-1 text-accent underline underline-offset-4">
                {locale === "en" ? "Company identity and references" : "회사 확인 정보와 외부 자료"}
              </Link>
            </div>
          ) : null}
          <p className="mt-2 text-sm leading-relaxed text-zinc-500">{t("moqSummary")}</p>
          <p className="mt-2 text-sm leading-relaxed text-zinc-500">{t("paymentSummary")}</p>
          {company_address ? (
            <p className="mt-3 text-sm leading-relaxed text-zinc-500">{company_address}</p>
          ) : null}
          {public_email ? (
            <a href={`mailto:${public_email}`} className="mt-2 block text-sm text-accent hover:underline">
              {public_email}
            </a>
          ) : null}
          {public_phone ? (
            <a href={`tel:${public_phone.replace(/\s/g, "")}`} className="mt-1 block text-sm text-zinc-600 hover:text-accent">
              {t("phoneLabel")}: {public_phone}
            </a>
          ) : null}
          {showWhatsApp ? (
            <a
              href={whatsAppHref(public_whatsapp!)}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1 block text-sm text-zinc-600 hover:text-accent"
            >
              {t("whatsappLabel")}: {public_whatsapp}
            </a>
          ) : null}
          {business_hours ? (
            <p className="mt-2 text-sm text-zinc-500">
              {t("hoursLabel")}: {business_hours}
            </p>
          ) : null}
          {avg_lead_time ? (
            <p className="mt-1 text-sm text-zinc-500">
              {t("leadTimeLabel")}: {avg_lead_time}
            </p>
          ) : null}
          {registration ? (
            <p className="mt-1 text-sm text-zinc-500">
              {t("registrationLabel")}: {registration}
            </p>
          ) : null}
          {showInstagram || showFacebook ? (
            <div className="mt-4 flex gap-3 text-zinc-400">
              {showInstagram ? (
                <a
                  href={instagram_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                  aria-label="Instagram"
                >
                  IG
                </a>
              ) : null}
              {showFacebook ? (
                <a
                  href={facebook_url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-accent"
                  aria-label="Facebook"
                >
                  FB
                </a>
              ) : null}
            </div>
          ) : null}
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-zinc-900">{t("infoTitle")}</h3>
          <ul className="space-y-1 text-sm text-zinc-500 sm:space-y-2">
            <li>
              <Link prefetch={false} href="/shipping" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("shipping")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/cart" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("quoteList")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/payment" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("payment")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/returns" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("returns")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/faq" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("faq")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/wholesale-inquiry" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("wholesale")}
              </Link>
            </li>
            <li><Link prefetch={false} href="/import-inquiry" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">{t("importInquiry")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-zinc-900">{t("supportTitle")}</h3>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li>
              <Link prefetch={false} href="/categories" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("categories")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/products" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("catalog")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/order-guide" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("orderGuide")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/contact" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("contact")}
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 text-sm font-bold uppercase tracking-wide text-zinc-900">{t("aboutTitle")}</h3>
          <ul className="space-y-2 text-sm text-zinc-500">
            <li>
              <Link prefetch={false} href="/about" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("about")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/terms" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("terms")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/privacy" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("privacy")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/signup" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("membership")}
              </Link>
            </li>
            <li>
              <Link prefetch={false} href="/sitemap" className="inline-flex min-h-11 items-center hover:text-accent hover:underline">
                {t("sitemap")}
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-zinc-100 bg-surface-muted px-4 py-5 text-center text-xs text-zinc-500">
        <ViewModeToggle />
        <p className="mt-4">
          {t("copyright", { brand })}
        </p>
      </div>
    </footer>
  );
}
