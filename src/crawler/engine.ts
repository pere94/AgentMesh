export interface FetchResult {
  ok: boolean;
  url: string;
  status?: number;
  text?: string;
  json?: unknown;
  error?: string;
}

export interface CrawlHit {
  url: string;
  result: FetchResult;
}

export async function fetchWithTimeout(url: string, timeout = 8000): Promise<FetchResult> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const res = await fetch(url, { signal: controller.signal, headers: { 'User-Agent': 'AgentMesh-PoC/1.0' } });
    clearTimeout(id);
    const text = await res.text();
    let json: unknown = null;
    try {
      json = JSON.parse(text);
    } catch {
      // not JSON
    }
    return { ok: res.ok, status: res.status, url, text, json };
  } catch (err: unknown) {
    clearTimeout(id);
    return { ok: false, url, error: err instanceof Error ? err.message : String(err) };
  }
}

export async function tryUrlsWithRetries(
  urls: string[],
  opts: { timeout?: number; retries?: number; retryDelay?: number } = {},
): Promise<CrawlHit | null> {
  const { timeout = 8000, retries = 2, retryDelay = 800 } = opts;

  for (const url of urls) {
    let attempt = 0;
    while (attempt <= retries) {
      const result = await fetchWithTimeout(url, timeout);
      if (result.ok && result.json) return { url, result };
      attempt += 1;
      if (attempt <= retries) await new Promise((r) => setTimeout(r, retryDelay * attempt));
    }
  }
  return null;
}
