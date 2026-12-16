import "server-only";
import { unstable_cache, revalidateTag } from "next/cache";
import { createServiceClient } from "@/lib/supabase/service";
import { applyExchangeRate, INITIAL_EXCHANGE_RATE, MIN_USD_KRW_RATE, koreaDay, type ExchangeRateState } from "./exchange-rate-policy";
import { fetchHanaRate, type HanaExchangeRateQuote } from "./exchange-rate-hana";

const BUCKET = "site-config";
const PATH = "exchange-rate.json";
export async function readExchangeRate(): Promise<ExchangeRateState> {
  const service = createServiceClient();
  if (!service) return { ...INITIAL_EXCHANGE_RATE };
  // Authenticated download bypasses public CDN staleness after replacement.
  const { data, error } = await service.storage.from(BUCKET).download(PATH);
  if (error || !data) throw new Error("환율 설정을 읽지 못했습니다.");
  const state = JSON.parse(await data.text()) as ExchangeRateState;
  if (!Number.isFinite(state.appliedRate) || state.appliedRate < MIN_USD_KRW_RATE) throw new Error("환율 설정이 올바르지 않습니다.");
  return state;
}
export const getExchangeRate = unstable_cache(readExchangeRate, ["exchange-rate-hana-1350-v2"], { revalidate: 60, tags: ["exchange-rate"] });

function hasNewerHanaNotice(state: ExchangeRateState, quote: HanaExchangeRateQuote): boolean {
  if (state.source !== "hana" || !state.rateDate) return false;
  if (state.rateDate !== quote.date) return state.rateDate > quote.date;
  const storedTime = Date.parse(state.publishedAt || "");
  const quoteTime = Date.parse(quote.publishedAt);
  if (Number.isFinite(storedTime) && storedTime !== quoteTime) return storedTime > quoteTime;
  return typeof state.sourceRound === "number" && state.sourceRound > quote.sourceRound;
}

export async function refreshExchangeRate(force = false): Promise<ExchangeRateState> {
  const previous = await readExchangeRate();
  const attemptedAt = new Date().toISOString();
  // A successful legacy/Frankfurter check must not suppress the source upgrade.
  if (!force && previous.source === "hana" && previous.checkedAt && koreaDay(previous.checkedAt) === koreaDay(attemptedAt)) return previous;
  let next: ExchangeRateState;
  try {
    const quote = await fetchHanaRate(new Date(attemptedAt));
    const latest = await readExchangeRate();
    // A slower response for an older bank notice must not roll back a newer one.
    if (hasNewerHanaNotice(latest, quote)) return latest;
    next = {
      marketRate: quote.rate, appliedRate: applyExchangeRate(quote.rate),
      rateDate: quote.date, publishedAt: quote.publishedAt, sourceRound: quote.sourceRound,
      source: "hana", checkedAt: new Date().toISOString(), attemptedAt, error: null,
    };
  } catch {
    const latest = await readExchangeRate().catch(() => previous);
    // Keep both the rate and its provenance if another refresh has succeeded.
    const refreshed = latest.checkedAt !== previous.checkedAt || latest.source !== previous.source ||
      latest.publishedAt !== previous.publishedAt || latest.sourceRound !== previous.sourceRound ||
      latest.marketRate !== previous.marketRate;
    if (refreshed && latest.checkedAt && Date.parse(latest.checkedAt) >= Date.parse(attemptedAt)) return latest;
    next = { ...latest, attemptedAt, error: "하나은행 환율을 조회하지 못해 마지막 정상 환율을 유지합니다. 다시 확인해 주세요." };
  }
  const service = createServiceClient();
  if (!service) throw new Error("환율 저장 서비스가 준비되지 않았습니다.");
  const { error } = await service.storage.from(BUCKET).upload(PATH, JSON.stringify(next), { upsert: true, contentType: "application/json", cacheControl: "0" });
  if (error) throw new Error("환율을 저장하지 못했습니다. 기존 환율을 유지합니다.");
  revalidateTag("exchange-rate", { expire: 0 });
  return next;
}
