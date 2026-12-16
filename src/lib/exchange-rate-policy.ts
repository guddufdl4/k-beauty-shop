export const MIN_USD_KRW_RATE = 1350;
export type ExchangeRateState = {
  marketRate: number | null;
  appliedRate: number;
  rateDate: string | null;
  checkedAt: string | null;
  attemptedAt: string | null;
  error: string | null;
  source?: "hana" | "frankfurter";
  publishedAt?: string | null;
  sourceRound?: number | null;
};
export const INITIAL_EXCHANGE_RATE: ExchangeRateState = {
  marketRate: null, appliedRate: MIN_USD_KRW_RATE, rateDate: null,
  checkedAt: null, attemptedAt: null, error: null,
};
export function applyExchangeRate(rate: number): number {
  if (!Number.isFinite(rate) || rate <= 0) throw new Error("Invalid exchange rate");
  return Math.max(MIN_USD_KRW_RATE, Math.round(rate * 100) / 100);
}
export function koreaDay(date: string): string {
  return new Date(Date.parse(date) + 9 * 3600000).toISOString().slice(0, 10);
}
