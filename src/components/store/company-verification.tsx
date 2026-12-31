import type { PublicSiteContact } from "@/lib/site-settings";
import { resolveSiteUrl } from "@/lib/site-url";
import {
  getCompanyVerificationCopy,
  isVerifiedCompanyContact,
  VERIFIED_COMPANY_IDENTITY,
} from "@/lib/store/company-verification";

type Props = {
  locale: string;
  contact: Pick<
    PublicSiteContact,
    "store_name" | "company_registration" | "company_address" | "public_email"
  >;
};

export function CompanyVerification({ locale, contact }: Props) {
  const copy = getCompanyVerificationCopy(locale);
  if (
    !copy ||
    !isVerifiedCompanyContact(contact) ||
    resolveSiteUrl() !== "https://www.hmtkorea.com"
  ) return null;

  const company = VERIFIED_COMPANY_IDENTITY;
  const primaryName = locale === "ko" ? company.legalNameKo : company.legalNameEn;
  const secondaryName = locale === "ko" ? company.legalNameEn : company.legalNameKo;

  return (
    <section
      id="company-verification"
      aria-labelledby="company-verification-title"
      className="mt-10 scroll-mt-24 bg-violet-50/40"
    >
      <p className="text-xs font-semibold uppercase tracking-[0.15em] text-accent">
        {copy.eyebrow}
      </p>
      <h2 id="company-verification-title" className="mt-3">
        {copy.title}
      </h2>
      <p className="mt-3 text-sm text-zinc-600">{copy.intro}</p>
      <dl className="mt-6 grid gap-5 border-y border-violet-100 py-5 sm:grid-cols-2">
        <div>
          <dt className="text-xs font-medium text-zinc-500">{copy.operatorLabel}</dt>
          <dd className="mt-1 break-words text-sm text-zinc-900">
            <span className="block font-semibold">{primaryName}</span>
            <span className="mt-1 block text-zinc-600">{secondaryName}</span>
          </dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-zinc-500">{copy.registrationLabel}</dt>
          <dd className="mt-1 text-sm font-semibold text-zinc-900">
            {company.businessRegistration}
          </dd>
        </div>
        {contact.company_address ? (
          <div>
            <dt className="text-xs font-medium text-zinc-500">{copy.addressLabel}</dt>
            <dd className="mt-1 break-words text-sm text-zinc-700">{contact.company_address}</dd>
          </div>
        ) : null}
        {contact.public_email ? (
          <div>
            <dt className="text-xs font-medium text-zinc-500">{copy.emailLabel}</dt>
            <dd className="mt-1 break-words text-sm">
              <a className="font-medium text-accent underline underline-offset-4" href={`mailto:${contact.public_email}`}>
                {contact.public_email}
              </a>
            </dd>
          </div>
        ) : null}
      </dl>
      <h3 className="mt-6 text-sm font-semibold text-zinc-900">{copy.referencesTitle}</h3>
      <ul className="mt-3 space-y-4">
        {copy.references.map((reference) => (
          <li key={reference.href}>
            <a
              href={reference.href}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-accent underline underline-offset-4"
            >
              {reference.label}
              <span aria-hidden="true">↗</span>
            </a>
            <p className="text-xs text-zinc-600">{reference.description}</p>
          </li>
        ))}
      </ul>
      <p className="mt-4 text-xs text-zinc-500">{copy.externalLinkHint}</p>
      <p className="mt-6 text-sm text-zinc-600">{copy.awardSummary}</p>
      <a href="#export-award" className="mt-2 inline-flex min-h-11 items-center text-sm font-medium text-accent underline underline-offset-4">
        {copy.certificateLabel}
      </a>
      <div className="mt-6 border-t border-violet-100 pt-5">
        <a
          href="/company/hmt-company-profile-en.pdf"
          download="hmt-company-profile-en.pdf"
          className="inline-flex min-h-11 items-center rounded-full border border-violet-200 bg-white px-5 py-2 text-sm font-semibold text-accent hover:bg-violet-50"
        >
          {copy.profileLabel}
        </a>
        <p className="mt-2 text-xs text-zinc-500">{copy.profileHint}</p>
      </div>
    </section>
  );
}
