"use client";

import { useActionState } from "react";
import { useTranslations } from "next-intl";
import { addToCart, type CartActionState } from "@/app/actions/cart";
import { Link } from "@/i18n/navigation";
import { withReturnTo } from "@/lib/auth/return-to";

/** Keep only the interactive quote action in the browser, not the entire product record. */
export function ProductCardQuoteButton({ productId, slug, quantity, soldOut, soldOutLabel }: {
  productId: string; slug: string; quantity: number; soldOut: boolean; soldOutLabel: string;
}) {
  const t = useTranslations("cart");
  const [state, action, pending] = useActionState(addToCart, {} as CartActionState);
  return <form action={action} className="mt-3">
    <input type="hidden" name="productId" value={productId} />
    <input type="hidden" name="quantity" value={quantity} />
    <button type="submit" disabled={pending || soldOut} className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-accent bg-white px-2 py-2 text-sm font-medium text-accent transition-colors hover:bg-accent hover:text-white disabled:cursor-not-allowed disabled:border-zinc-200 disabled:bg-zinc-100 disabled:text-zinc-400">
      <svg aria-hidden viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M3 3h2l3 12h10l3-9H6"/><circle cx="9" cy="20" r="1"/><circle cx="18" cy="20" r="1"/></svg>
      {pending ? t("adding") : soldOut ? soldOutLabel : t("addToQuote")}
    </button>
    {state.error ? <p role="alert" className="mt-2 text-xs text-red-700">{state.error}{state.error === t("errors.authRequired") ? <Link href={withReturnTo("/login", `/products/${slug}`)} className="ml-1 underline">{t("loginToQuote")}</Link> : null}</p> : null}
    {state.success ? <p role="status" className="mt-2 text-xs text-green-700">{state.success}</p> : null}
  </form>;
}
