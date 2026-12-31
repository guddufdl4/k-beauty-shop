import { Link } from "@/i18n/navigation";
import { getHomepageCompanyEvidenceCopy } from "@/lib/store/homepage-company-evidence";

export function HomepageCompanyEvidence({ locale }: { locale: string }) {
  const copy = getHomepageCompanyEvidenceCopy(locale);
  if (!copy) return null;

  return (
    <aside
      className="homepage-company-evidence"
      aria-labelledby="homepage-company-evidence-label"
    >
      <p id="homepage-company-evidence-label">{copy.label}</p>
      <p>{copy.description}</p>
      <div className="homepage-evidence-links">
        <Link href="/about#export-award">
          {copy.awardLink}
          <span aria-hidden="true"> ↗</span>
        </Link>
        <Link href="/about#company-verification">
          {copy.contactLink}
          <span aria-hidden="true"> ↗</span>
        </Link>
      </div>
    </aside>
  );
}
