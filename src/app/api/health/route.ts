import { createPublicClient } from "@/lib/supabase/service";

export const dynamic = "force-dynamic";
let pending: Promise<boolean> | null = null;
let lastCheck: { at: number; healthy: boolean } | null = null;

async function databaseReady(): Promise<boolean> {
  if (lastCheck && Date.now() - lastCheck.at < 15_000) return lastCheck.healthy;
  if (!pending) {
    pending = (async () => {
      let healthy = false;
      try {
        const client = createPublicClient();
        if (client) {
          const result = await client.from("products").select("id").eq("status", "active")
            .limit(1).abortSignal(AbortSignal.timeout(5_000));
          healthy = !result.error && Array.isArray(result.data) && result.data.length > 0;
        }
      } catch { healthy = false; }
      lastCheck = { at: Date.now(), healthy };
      return healthy;
    })().finally(() => { pending = null; });
  }
  return pending;
}

export async function GET() {
  const healthy = await databaseReady();
  return Response.json({ status: healthy ? "ok" : "unavailable" }, {
    status: healthy ? 200 : 503,
    headers: { "Cache-Control": "no-store", ...(healthy ? {} : { "Retry-After": "15" }) },
  });
}
