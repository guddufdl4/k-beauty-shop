import { Link } from "@/i18n/navigation";
import { getHomepageBuyerCopy } from "@/lib/store/homepage-buyer-copy";
import "./homepage-buyer-guide.css";

type Props = { locale: string };

export function HomepageBuyerEssentials({ locale }: Props) {
  const copy = getHomepageBuyerCopy(locale);
  if (!copy) return null;

  return (
    <section
      className="buyer-essentials refresh-container"
      aria-labelledby="buyer-essentials-title"
    >
      <div className="buyer-essentials-heading">
        <h2 id="buyer-essentials-title">{copy.essentialsTitle}</h2>
        <Link href="/order-guide" className="buyer-guide-link">
          {copy.orderGuide}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <dl className="buyer-essentials-grid">
        {copy.essentials.map((item) => (
          <div key={item.label}>
            <dt>{item.label}</dt>
            <dd>
              <strong>{item.value}</strong>
              <p>{item.description}</p>
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function HomepageBuyerQuestions({ locale }: Props) {
  const copy = getHomepageBuyerCopy(locale);
  if (!copy) return null;

  return (
    <section
      className="buyer-questions refresh-container"
      aria-labelledby="buyer-questions-title"
    >
      <div className="buyer-questions-intro">
        <p className="buyer-guide-eyebrow">{copy.questionsEyebrow}</p>
        <h2 id="buyer-questions-title">{copy.questionsTitle}</h2>
        <p className="buyer-questions-description">{copy.questionsDescription}</p>
        <Link href="/about" className="buyer-guide-link">
          {copy.aboutLabel}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
      <div className="buyer-questions-content">
        <div className="buyer-questions-list">
          {copy.questions.map((item, index) => (
            <details key={item.question} open={index === 0}>
              <summary>
                <span>{item.question}</span>
                <span className="buyer-question-toggle" aria-hidden="true">
                  +
                </span>
              </summary>
              <div className="buyer-question-answer">
                <p>{item.answer}</p>
                {item.link ? (
                  <Link href={item.link.href} className="buyer-guide-link">
                    {item.link.label}
                    <span aria-hidden="true">↗</span>
                  </Link>
                ) : null}
              </div>
            </details>
          ))}
        </div>
        <Link href="/faq" className="buyer-guide-link buyer-questions-all">
          {copy.allQuestions}
          <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </section>
  );
}
