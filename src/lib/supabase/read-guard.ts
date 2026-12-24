/** Per-process protection for Data API reads; auth and writes are never replayed. */
const failures = new Map<string, { count: number; retryAt: number }>();
const READ_TIMEOUT_MS = 10_000;
const COOLDOWN_MS = 15_000;

export async function guardedDataRead(
  url: string,
  init: RequestInit,
  send: (init: RequestInit) => Promise<Response>,
): Promise<Response> {
  const parsed = new URL(url);
  const method = (init.method ?? "GET").toUpperCase();
  const dataRead = parsed.pathname.startsWith("/rest/v1/") ||
    parsed.pathname.startsWith("/storage/v1/object/");
  if (!dataRead || !["GET", "HEAD"].includes(method)) {
    return send(init);
  }
  const key = parsed.origin;
  const state = failures.get(key);
  if (state && state.retryAt > Date.now()) {
    return new Response(JSON.stringify({ message: "Database temporarily unavailable; please retry shortly" }), {
      status: 503, headers: { "Content-Type": "application/json", "Retry-After": "15" },
    });
  }
  const signal = init.signal
    ? AbortSignal.any([init.signal, AbortSignal.timeout(READ_TIMEOUT_MS)])
    : AbortSignal.timeout(READ_TIMEOUT_MS);
  const failed = () => {
    const count = (failures.get(key)?.count ?? 0) + 1;
    failures.set(key, { count, retryAt: count >= 3 ? Date.now() + COOLDOWN_MS : 0 });
  };
  try {
    const response = await send({ ...init, signal });
    if (response.status >= 500 || response.status === 429) failed();
    else if (response.ok) failures.delete(key);
    return response;
  } catch (error) {
    // Caller cancellation does not count as a database outage.
    if (!init.signal?.aborted) failed();
    throw error;
  }
}
