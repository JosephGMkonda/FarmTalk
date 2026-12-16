/**
 * Shared fetch wrapper for the two hosted backends (Render + Railway).
 *
 * - Probes each server at startup and uses the first one that actually serves
 *   the API (a platform 404 / 502 / 503 does NOT count as available).
 * - Retries cold starts, then switches to the other server if needed.
 */

const PRIMARY_BASE = process.env.EXPO_PUBLIC_API_URL || 'http://127.0.0.1:8000/api';
// EXPO_PUBLIC_API_URL is the primary (Railway). EXPO_PUBLIC_API_URL_FALLBACK
// is the secondary (Render). The old _RAILWAY name is still accepted.
const FALLBACK_BASE = process.env.EXPO_PUBLIC_API_URL_FALLBACK || process.env.EXPO_PUBLIC_API_URL_RAILWAY || '';
const BASES = [PRIMARY_BASE, FALLBACK_BASE].filter(Boolean);

const PROBE_PATH = '/posts/';
const PROBE_TIMEOUT_MS = 8000;
const REQUEST_TIMEOUT_MS = 45000;
const RETRY_DELAY_MS = 3000;
const ATTEMPTS_PER_SERVER = 2;
// 404 on hosted platforms often means "Application not found" (no active app).
const UNAVAILABLE_STATUS = new Set([404, 502, 503, 504]);

let activeIndex = 0;
let selectionPromise: Promise<void> | null = null;
let lastAttempts: string[] = [];

/** Exposed so the UI can show which URLs the app is actually using. */
export function getApiConfig() {
  return { bases: BASES, activeIndex, lastAttempts };
}

function sleep(ms: number) {
  return new Promise<void>((resolve) => setTimeout(resolve, ms));
}

/** Services build URLs from EXPO_PUBLIC_API_URL, so swap that prefix. */
function urlFor(input: string, base: string) {
  if (BASES.length === 0) return input;
  const configured = BASES[0];
  if (input.startsWith(configured)) return base + input.slice(configured.length);
  return input;
}

/** A server is usable only if it returns real API data, not an error page. */
async function probe(base: string): Promise<boolean> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), PROBE_TIMEOUT_MS);
  try {
    const res = await fetch(`${base}${PROBE_PATH}`, { signal: controller.signal });
    if (!res.ok) return false;
    const data = await res.json().catch(() => null);
    return !!data && (Array.isArray(data) || Array.isArray((data as any).results));
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

async function ensureServerSelected() {
  if (!selectionPromise) {
    selectionPromise = (async () => {
      if (BASES.length < 2) return;
      for (let i = 0; i < BASES.length; i++) {
        if (await probe(BASES[i])) {
          activeIndex = i;
          return;
        }
      }
      // Nothing responded — keep the primary; request retries will try both.
    })();
  }
  return selectionPromise;
}

export async function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  await ensureServerSelected();
  const { signal, ...rest } = init;
  lastAttempts = [];

  for (let serverOffset = 0; serverOffset < BASES.length; serverOffset++) {
    const index = (activeIndex + serverOffset) % BASES.length;
    const url = urlFor(input, BASES[index]);

    for (let attempt = 0; attempt < ATTEMPTS_PER_SERVER; attempt++) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const forwardAbort = () => controller.abort();
      signal?.addEventListener('abort', forwardAbort);

      try {
        const response = await fetch(url, { ...rest, signal: controller.signal });
        clearTimeout(timer);
        signal?.removeEventListener('abort', forwardAbort);

        if (UNAVAILABLE_STATUS.has(response.status)) {
          lastAttempts.push(`${index}: HTTP ${response.status}`);
          if (attempt < ATTEMPTS_PER_SERVER - 1) {
            await sleep(RETRY_DELAY_MS);
            continue;
          }
          break; // last attempt on this server — try the other one
        }

        activeIndex = index; // remember the server that answered
        return response;
      } catch (err) {
        clearTimeout(timer);
        signal?.removeEventListener('abort', forwardAbort);
        const reason = (err as any)?.name === 'AbortError' ? 'timeout' : 'network error';
        lastAttempts.push(`${index}: ${reason}`);

        if (signal?.aborted) throw err; // caller cancelled
        if (attempt < ATTEMPTS_PER_SERVER - 1) await sleep(RETRY_DELAY_MS);
      }
    }
  }

  const detail = lastAttempts.length ? ` [${lastAttempts.join(', ')}]` : '';
  throw new Error(`Network request failed on all available servers${detail} (URLs: ${BASES.join(' | ')})`);
}

export default apiFetch;
