import { createServiceClient } from "@/lib/supabase/service";

export const VISITOR_COOKIE = "hmt_vid";

const BOT_UA =
  /bot|crawler|spider|crawling|preview|facebookexternalhit|slurp|bingpreview|bytespider|gptbot|claudebot/i;

// Formatters are immutable. Reuse them rather than rebuilding ICU timezone
// state for every visit in the compatibility aggregation path.
const SEOUL_DATE_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
});
const SEOUL_HOUR_FORMATTER = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  hourCycle: "h23",
});

export type VisitDayStat = {
  date: string;
  visitors: number;
  views: number;
};

export type VisitChartPoint = {
  key: string;
  label: string;
  dateLabel: string | null;
  visitors: number;
  views: number;
};

export type StorefrontVisitStats = {
  todayVisitors: number;
  todayViews: number;
  yesterdayVisitors: number;
  last7Days: VisitDayStat[];
  last24Hours: VisitChartPoint[];
  last7DaysChart: VisitChartPoint[];
  last30DaysChart: VisitChartPoint[];
  totals: Record<"24h" | "7d" | "30d", { visitors: number; views: number }>;
  available: boolean;
};

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

export function seoulYmd(date = new Date()): string {
  const parts = SEOUL_DATE_FORMATTER.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  return `${year}-${month}-${day}`;
}

export function seoulDayStartIso(ymd: string): string {
  return `${ymd}T00:00:00+09:00`;
}

export function shiftSeoulYmd(ymd: string, days: number): string {
  const [year, month, day] = ymd.split("-").map(Number);
  const utc = Date.UTC(year, month - 1, day) + days * 24 * 60 * 60 * 1000;
  const shifted = new Date(utc);
  return `${shifted.getUTCFullYear()}-${pad(shifted.getUTCMonth() + 1)}-${pad(shifted.getUTCDate())}`;
}

const SEOUL_WEEKDAYS = ["일", "월", "화", "수", "목", "금", "토"];

export function seoulHourParts(date: Date): { ymd: string; hour: number; key: string } {
  const parts = SEOUL_HOUR_FORMATTER.formatToParts(date);
  const year = parts.find((part) => part.type === "year")?.value ?? "";
  const month = parts.find((part) => part.type === "month")?.value ?? "";
  const day = parts.find((part) => part.type === "day")?.value ?? "";
  const hour = Number(parts.find((part) => part.type === "hour")?.value ?? "0");
  const ymd = `${year}-${month}-${day}`;
  return { ymd, hour, key: `${ymd}T${pad(hour)}` };
}

export function formatVisitHourLabel(hour: number): string {
  const period = hour < 12 ? "오전" : "오후";
  const hour12 = hour % 12 === 0 ? 12 : hour % 12;
  return `${period} ${hour12}`;
}

export function formatVisitChartDate(ymd: string): string {
  const [, month, day] = ymd.split("-");
  return `${Number(month)}.${Number(day)}.`;
}

export function formatVisitDayLabel(ymd: string, today = seoulYmd()): string {
  const [year, month, day] = ymd.split("-").map(Number);
  if (!year || !month || !day) {
    return ymd;
  }
  const weekday = SEOUL_WEEKDAYS[new Date(Date.UTC(year, month - 1, day)).getUTCDay()] ?? "";
  const readable = `${month}월 ${day}일 (${weekday})`;
  if (ymd === today) {
    return `오늘 · ${readable}`;
  }
  if (ymd === shiftSeoulYmd(today, -1)) {
    return `어제 · ${readable}`;
  }
  return `${year}년 ${readable}`;
}

export function isLikelyBot(userAgent: string | null | undefined): boolean {
  return Boolean(userAgent && BOT_UA.test(userAgent));
}

export function normalizeVisitPath(raw: string | null | undefined): string | null {
  const path = String(raw ?? "").split("?")[0]?.trim() || "";
  if (!path.startsWith("/")) {
    return null;
  }
  if (
    path.startsWith("/admin") ||
    path.startsWith("/api") ||
    path.startsWith("/auth") ||
    path.includes("/_next")
  ) {
    return null;
  }
  return path.slice(0, 300);
}

function localeFromPath(path: string): string | null {
  const match = path.match(/^\/(en|ko|ja|zh|vi|id|th|ru|kk|uz|ky|tg|tk|fr|es)(?:\/|$)/);
  return match?.[1] ?? null;
}

export async function recordStorefrontVisit(input: {
  path: string;
  visitorKey: string;
}): Promise<boolean> {
  const path = normalizeVisitPath(input.path);
  const visitorKey = input.visitorKey.trim().slice(0, 80);
  if (!path || !visitorKey) {
    return false;
  }

  const supabase = createServiceClient();
  if (!supabase) {
    return false;
  }

  const since = new Date(Date.now() - 60 * 1000).toISOString();
  const { data: recent } = await supabase
    .from("storefront_visits")
    .select("id")
    .eq("visitor_key", visitorKey)
    .eq("path", path)
    .gte("visited_at", since)
    .limit(1);

  if (recent?.length) {
    return true;
  }

  const { error } = await supabase.from("storefront_visits").insert({
    path,
    locale: localeFromPath(path),
    visitor_key: visitorKey,
  });

  if (error) {
    return false;
  }
  return true;
}

function emptyStats(available: boolean): StorefrontVisitStats {
  return {
    todayVisitors: 0,
    todayViews: 0,
    yesterdayVisitors: 0,
    last7Days: [],
    last24Hours: [],
    last7DaysChart: [],
    last30DaysChart: [],
    totals: { "24h": { visitors: 0, views: 0 }, "7d": { visitors: 0, views: 0 }, "30d": { visitors: 0, views: 0 } },
    available,
  };
}

type VisitCount = { visitors: number; views: number };
type VisitAggregates = {
  days: Map<string, VisitCount>;
  hours: Map<string, VisitCount>;
  totals: StorefrontVisitStats["totals"];
};

function visitWindow(now: Date) {
  const today = seoulYmd(now);
  const start = shiftSeoulYmd(today, -29);
  const days = Array.from({ length: 30 }, (_, offset) => shiftSeoulYmd(start, offset));
  const hours = Array.from({ length: 24 }, (_, offset) =>
    seoulHourParts(new Date(now.getTime() - (23 - offset) * 60 * 60 * 1000)),
  );
  return { today, start, days, hours };
}

type VisitWindow = ReturnType<typeof visitWindow>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function isVisitCount(value: unknown): value is VisitCount {
  return isRecord(value) && Number.isSafeInteger(value.visitors) &&
    Number.isSafeInteger(value.views) && Number(value.visitors) >= 0 &&
    Number(value.views) >= Number(value.visitors);
}

function parseVisitAggregates(value: unknown, window: VisitWindow): VisitAggregates | null {
  if (!isRecord(value) || !isRecord(value.totals)) return null;
  const totals = value.totals;
  if (!isVisitCount(totals["24h"]) || !isVisitCount(totals["7d"]) ||
    !isVisitCount(totals["30d"])) return null;

  const readBuckets = (rows: unknown, keys: string[]) => {
    if (!Array.isArray(rows) || rows.length > keys.length) return null;
    const allowed = new Set(keys);
    const buckets = new Map<string, VisitCount>();
    for (const row of rows) {
      if (!isRecord(row) || typeof row.key !== "string") return null;
      const key = row.key;
      if (!isVisitCount(row) || !allowed.has(key) || buckets.has(key)) return null;
      buckets.set(key, { visitors: row.visitors, views: row.views });
    }
    return buckets;
  };
  const days = readBuckets(value.days, window.days);
  const hours = readBuckets(value.hours, window.hours.map((hour) => hour.key));
  if (!days || !hours) return null;
  return {
    days, hours,
    totals: { "24h": totals["24h"], "7d": totals["7d"], "30d": totals["30d"] },
  };
}

function formatVisitStats(window: VisitWindow, aggregate: VisitAggregates): StorefrontVisitStats {
  const { today } = window;
  const yesterday = shiftSeoulYmd(today, -1);
  const zero = { visitors: 0, views: 0 };
  const last7Days: VisitDayStat[] = window.days.slice(-7).map((date) => ({
    date, ...(aggregate.days.get(date) ?? zero),
  }));
  const last7DaysChart: VisitChartPoint[] = last7Days.map((day) => ({
    key: day.date,
    label: day.date === today ? "오늘" : day.date === yesterday ? "어제" : formatVisitChartDate(day.date),
    dateLabel: formatVisitChartDate(day.date),
    visitors: day.visitors,
    views: day.views,
  }));
  const last30DaysChart: VisitChartPoint[] = window.days.map((date) => ({
    key: date, label: formatVisitChartDate(date), dateLabel: null,
    ...(aggregate.days.get(date) ?? zero),
  }));
  let previousYmd = "";
  const last24Hours: VisitChartPoint[] = window.hours.map((hour) => {
    const point = {
      key: hour.key,
      label: formatVisitHourLabel(hour.hour),
      dateLabel: previousYmd !== hour.ymd ? formatVisitChartDate(hour.ymd) : null,
      ...(aggregate.hours.get(hour.key) ?? zero),
    };
    previousYmd = hour.ymd;
    return point;
  });
  return {
    todayVisitors: aggregate.days.get(today)?.visitors ?? 0,
    todayViews: aggregate.days.get(today)?.views ?? 0,
    yesterdayVisitors: aggregate.days.get(yesterday)?.visitors ?? 0,
    last7Days: last7Days.reverse(),
    last24Hours,
    last7DaysChart,
    last30DaysChart,
    totals: aggregate.totals,
    available: true,
  };
}

// Compatibility for deployments where the aggregate migration has not landed.
// Page concurrency is bounded, and rows are accumulated once without retaining
// a second 30-day copy or recreating timezone formatters per row.
async function getPaginatedVisitAggregates(
  supabase: NonNullable<ReturnType<typeof createServiceClient>>,
  window: VisitWindow,
): Promise<VisitAggregates | null> {
  const pageSize = 1000;
  const end = seoulDayStartIso(shiftSeoulYmd(window.today, 1));
  const readPage = (offset: number, withCount = false) => supabase.from("storefront_visits")
    .select("visited_at, visitor_key", withCount ? { count: "exact" } : {})
    .gte("visited_at", seoulDayStartIso(window.start)).lt("visited_at", end)
    .order("visited_at", { ascending: true }).order("id", { ascending: true })
    .range(offset, offset + pageSize - 1);

  type Bucket = { visitors: Set<string>; views: number };
  const byDay = new Map(window.days.map((date) => [date, { visitors: new Set<string>(), views: 0 }]));
  const byHour = new Map(window.hours.map((hour) => [hour.key, { visitors: new Set<string>(), views: 0 }]));
  const accumulate = (rows: { visited_at?: unknown; visitor_key?: unknown }[]) => {
    for (const row of rows) {
      const visitedAt = String(row.visited_at ?? "");
      const visitorKey = String(row.visitor_key ?? "");
      if (!visitedAt || !visitorKey) continue;
      const parts = seoulHourParts(new Date(visitedAt));
      const day = byDay.get(parts.ymd);
      if (!day) continue;
      day.views += 1;
      day.visitors.add(visitorKey);
      const hour = byHour.get(parts.key);
      if (hour) {
        hour.views += 1;
        hour.visitors.add(visitorKey);
      }
    }
  };

  const first = await readPage(0, true);
  if (first.error) return null;
  const expectedCount = typeof first.count === "number" && Number.isSafeInteger(first.count) && first.count >= 0
    ? first.count : null;
  accumulate(first.data ?? []);
  let more = first.data?.length === pageSize;
  for (let offset = pageSize; more;) {
    // The count bounds speculative work, not returned data: if the last known
    // page fills up with new visits, continue until an actually short page.
    const remaining = expectedCount === null ? 1 : Math.max(1, Math.ceil((expectedCount - offset) / pageSize));
    const width = Math.min(4, remaining);
    const pages = await Promise.all(Array.from({ length: width }, (_, index) => readPage(offset + index * pageSize)));
    if (pages.some((page) => page.error)) return null;
    for (const page of pages) {
      const rows = page.data ?? [];
      accumulate(rows);
      if (rows.length < pageSize) {
        more = false;
        break;
      }
    }
    offset += width * pageSize;
  }

  const summarize = (buckets: Iterable<Bucket>): VisitCount => {
    const visitors = new Set<string>();
    let views = 0;
    for (const bucket of buckets) {
      views += bucket.views;
      for (const visitor of bucket.visitors) visitors.add(visitor);
    }
    return { visitors: visitors.size, views };
  };
  const counts = (buckets: Map<string, Bucket>) => new Map([...buckets].map(([key, bucket]) =>
    [key, { visitors: bucket.visitors.size, views: bucket.views }],
  ));
  return {
    days: counts(byDay),
    hours: counts(byHour),
    totals: {
      "24h": summarize(byHour.values()),
      "7d": summarize(window.days.slice(-7).map((day) => byDay.get(day)!)),
      "30d": summarize(byDay.values()),
    },
  };
}

export async function getStorefrontVisitStats(): Promise<StorefrontVisitStats> {
  const supabase = createServiceClient();
  if (!supabase) return emptyStats(false);

  const now = new Date();
  const window = visitWindow(now);
  try {
    const result = await supabase.rpc("get_storefront_visit_stats", { p_now: now.toISOString() });
    if (!result.error) {
      const aggregate = parseVisitAggregates(result.data, window);
      return aggregate ? formatVisitStats(window, aggregate) : emptyStats(false);
    }
    // Other errors (including permission and connection failures) remain
    // unavailable, rather than issuing a costly second set of failing queries.
    if (result.error.code !== "PGRST202" && result.error.code !== "42883") return emptyStats(false);
    const aggregate = await getPaginatedVisitAggregates(supabase, window);
    return aggregate ? formatVisitStats(window, aggregate) : emptyStats(false);
  } catch {
    // A rejected transport must settle the dashboard's streamed section too.
    return emptyStats(false);
  }
}
