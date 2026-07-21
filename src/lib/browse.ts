/**
 * Minimal "browse a URL" tool: fetches a page and extracts readable text.
 * Blocks localhost/private-network targets so the server can't be tricked
 * into calling internal services (a basic SSRF guard).
 */

const BLOCKED_HOSTS = /^(localhost|127\.|0\.0\.0\.0|10\.|172\.(1[6-9]|2\d|3[0-1])\.|192\.168\.|169\.254\.|::1)/;

export interface BrowseResult {
  title: string;
  text: string;
  url: string;
}

export async function browseUrl(rawUrl: string): Promise<BrowseResult> {
  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("That doesn't look like a valid URL.");
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new Error("Only http/https URLs are supported.");
  }
  if (BLOCKED_HOSTS.test(url.hostname)) {
    throw new Error("Requests to internal/private addresses are blocked.");
  }

  const res = await fetch(url.toString(), {
    headers: { "User-Agent": "JarvisOS-Browser/1.0" },
    signal: AbortSignal.timeout(8000),
  });
  if (!res.ok) throw new Error(`Fetch failed with status ${res.status}.`);

  const html = await res.text();
  const title = /<title[^>]*>([^<]*)<\/title>/i.exec(html)?.[1]?.trim() ?? url.hostname;
  const text = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 4000);

  return { title, text, url: url.toString() };
}
