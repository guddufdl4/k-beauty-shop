import { Link } from "@/i18n/navigation";
import { getOrderPreparationCopy } from "@/lib/store/order-preparation-copy";

export function OrderPreparationChecklist({ locale }: { locale: string }) {
  const copy = getOrderPreparationCopy(locale);
  if (!copy) return null;

  return (
    <section
      id="order-preparation"
      aria-labelledby="order-preparation-title"
      className="mt-8 bg-white"
    >
      <h2 id="order-preparation-title">{copy.title}</h2>
      <p className="mt-3 text-sm text-zinc-600">{copy.intro}</p>
      <table className="mt-5 w-full table-fixed border-collapse text-left text-xs leading-6 sm:text-sm">
        <caption className="sr-only">{copy.title}</caption>
        <thead className="border-b border-zinc-200 bg-zinc-50 text-zinc-800">
          <tr>
            <th scope="col" className="w-[30%] px-3 py-3 font-semibold">
              {copy.fieldHeading}
            </th>
            <th scope="col" className="px-3 py-3 font-semibold">
              {copy.detailHeading}
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-100">
          {copy.fields.map((field) => (
            <tr key={field.label}>
              <th
                scope="row"
                className="break-words px-3 py-4 align-top font-medium text-zinc-900"
              >
                {field.label}
              </th>
              <td className="break-words px-3 py-4 align-top text-zinc-600">
                {field.description}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p className="mt-5 text-sm text-zinc-600">{copy.inquiryNote}</p>
      <p className="mt-4 rounded-lg bg-zinc-50 p-4 text-xs text-zinc-600 sm:text-sm">
        {copy.draftNote}
      </p>
      <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium">
        <Link href="/" className="text-accent underline underline-offset-4">
          {copy.overviewLink}
        </Link>
        <Link
          href="/wholesale-inquiry"
          className="text-accent underline underline-offset-4"
        >
          {copy.inquiryLink}
        </Link>
      </div>
    </section>
  );
}
