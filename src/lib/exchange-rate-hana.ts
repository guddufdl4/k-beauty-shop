import "server-only";

export const HANA_RATE_ENDPOINT = "https://www.kebhana.com/cms/rate/wpfxd651_01i_01.do";
export const HANA_RATE_PAGE_URL = "https://www.kebhana.com/cont/mall/mall15/mall1501/index.jsp";
export const HANA_RATE_TIMEOUT_MS = 9000;

export type HanaRate = {
  rate: number;
  date: string;
  publishedAt: string;
  sourceRound: number;
};
export type HanaExchangeRateQuote = HanaRate;

const DAY_MS = 86400000;
const KST_MS = 9 * 3600000;
const MAX_RESPONSE_LENGTH = 100000;

function text(html: string): string {
  return html
    .replace(/<!--[\s\S]*?-->/g, " ")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;|&#160;|&#x0*a0;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function dateString(year: string, month: string, day: string): string {
  const y = Number(year), m = Number(month), d = Number(day);
  const value = new Date(Date.UTC(y, m - 1, d));
  if (y < 1900 || y > 2200 || value.getUTCFullYear() !== y || value.getUTCMonth() + 1 !== m || value.getUTCDate() !== d) {
    throw new Error("Invalid Hana exchange-rate date");
  }
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

/** Parse the bank's USD row, not cash/transfer prices or a different currency. */
export function parseHanaRate(html: string, now = new Date()): HanaRate {
  if (typeof html !== "string" || !html.length || html.length > MAX_RESPONSE_LENGTH || !Number.isFinite(now.getTime())) {
    throw new Error("Invalid Hana exchange-rate response");
  }

  const visible = text(html);
  const base = visible.match(/기준일\s*:?\s*(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일/);
  const posted = visible.match(/고시일시\s*:?\s*(\d{4})\s*년\s*(\d{1,2})\s*월\s*(\d{1,2})\s*일\s*(\d{1,2})\s*시\s*(\d{1,2})\s*분\s*(\d{1,2})\s*초\s*\(\s*(\d{1,5})\s*회차\s*\)/);
  if (!base || !posted) throw new Error("Missing Hana exchange-rate publication metadata");
  const date = dateString(base[1], base[2], base[3]);
  const scriptDate = html.match(/\b(?:var|let|const)\s+regYmdt\s*=\s*["'](\d{8})["']/);
  if (scriptDate && scriptDate[1] !== date.replace(/-/g, "")) {
    throw new Error("Mismatched Hana exchange-rate date");
  }
  const postedDate = dateString(posted[1], posted[2], posted[3]);
  const hour = Number(posted[4]), minute = Number(posted[5]), second = Number(posted[6]);
  const sourceRound = Number(posted[7]);
  if (hour > 23 || minute > 59 || second > 59 || sourceRound < 1) {
    throw new Error("Invalid Hana exchange-rate publication time");
  }
  const postedMs = Date.parse(`${postedDate}T${posted[4].padStart(2, "0")}:${posted[5].padStart(2, "0")}:${posted[6].padStart(2, "0")}+09:00`);
  const baseMs = Date.parse(`${date}T00:00:00+09:00`);
  const todayKst = new Date(now.getTime() + KST_MS).toISOString().slice(0, 10);
  const calendarAge = (Date.parse(todayKst) - Date.parse(date)) / DAY_MS;
  // A previous business day's final posting can occur on the following morning.
  // Keep the base date and actual publication instant separate.
  if (calendarAge < 0 || postedMs > now.getTime() + 5 * 60000 || postedMs < baseMs) {
    throw new Error("Future or inconsistent Hana exchange-rate publication");
  }
  if (calendarAge > 7 || now.getTime() - postedMs > 7 * DAY_MS) {
    throw new Error("Stale Hana exchange-rate publication");
  }

  const usdRows: string[][] = [];
  for (const table of html.matchAll(/<table\b[^>]*>[\s\S]*?<\/table>/gi)) {
    const header = table[0].match(/<thead\b[^>]*>[\s\S]*?<\/thead>/i)?.[0];
    if (!header || !text(header).replace(/\s/g, "").includes("매매기준율")) continue;
    const topHeader = header.match(/<tr\b[^>]*>[\s\S]*?<\/tr>/i)?.[0] ?? "";
    let column = 0;
    let baseColumn = -1;
    let conversionColumn = -1;
    const layout: string[] = [];
    for (const cell of topHeader.matchAll(/<th\b([^>]*)>([\s\S]*?)<\/th>/gi)) {
      const label = text(cell[2]).replace(/\s/g, "");
      const width = Number(cell[1].match(/\bcolspan\s*=\s*["']?(\d+)/i)?.[1] ?? 1);
      if (label === "매매기준율") baseColumn = column;
      if (label === "미화환산율") conversionColumn = column;
      layout.push(`${label}:${width}`);
      column += width;
    }
    if (column !== 11 || baseColumn !== 8 || conversionColumn !== 10 || layout.join("|") !== "통화:1|현찰:4|송금:2|외화수표파실때:1|매매기준율:1|환가료율:1|미화환산율:1") {
      throw new Error("Changed Hana USD base-rate column layout");
    }
    for (const row of table[0].matchAll(/<tr\b[^>]*>[\s\S]*?<\/tr>/gi)) {
      const cells = [...row[0].matchAll(/<td\b[^>]*>([\s\S]*?)<\/td>/gi)].map(cell => text(cell[1]));
      if (cells[0]?.replace(/\s/g, "") === "미국USD") usdRows.push(cells);
    }
  }
  if (usdRows.length !== 1 || usdRows[0].length !== 11) {
    throw new Error("Missing or changed Hana USD exchange-rate table");
  }
  // Official table: currency, cash buy/spread/sell/spread, transfer send/receive,
  // foreign cheque, BASE RATE, exchange commission, USD conversion rate.
  const baseCell = usdRows[0][8];
  if (!/^(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d{1,2})?$/.test(baseCell)) {
    throw new Error("Invalid Hana USD base-rate value");
  }
  const rate = Number(baseCell.replace(/,/g, ""));
  if (!Number.isFinite(rate) || rate < 100 || rate > 10000 || Number(usdRows[0][10].replace(/,/g, "")) !== 1) {
    throw new Error("Invalid Hana USD base-rate value");
  }
  return { rate, date, publishedAt: new Date(postedMs).toISOString(), sourceRound };
}

/** One public, bounded request. The bank already rolls holidays back to its latest posting. */
export async function fetchHanaRate(now = new Date()): Promise<HanaRate> {
  const response = await fetch(HANA_RATE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
      "X-Requested-With": "XMLHttpRequest",
      Accept: "text/html",
      Referer: "https://www.kebhana.com/cms/rate/wpfxd651_01i.do",
    },
    body: new URLSearchParams({
      ajax: "true",
      curCd: "USD",
      pbldDvCd: "3",
      pbldSqn: "",
      inqStrDt: "",
      inqKindCd: "1",
      requestTarget: "searchContentDiv",
    }),
    cache: "no-store",
    credentials: "omit",
    redirect: "error",
    signal: AbortSignal.timeout(HANA_RATE_TIMEOUT_MS),
  });
  if (response.status !== 200 || !response.headers.get("content-type")?.toLowerCase().includes("text/html")) {
    throw new Error("Hana exchange-rate service unavailable");
  }
  return parseHanaRate(await response.text(), now);
}
