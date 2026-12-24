/**
 * Returns a normalized public http(s) URL, or null. Used for every link a
 * visitor can submit, so "javascript:" and internal addresses never get stored.
 */
export function toPublicHttpUrl(value: string | null | undefined, maxLength = 500): string | null {
  const raw = value?.trim();
  if (!raw || raw.length > maxLength) return null;
  let url: URL;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;

  const host = url.hostname.toLowerCase();
  const isPrivate =
    host === "localhost" ||
    host.startsWith("[") ||
    host.endsWith(".local") ||
    host.endsWith(".internal") ||
    /^(0|10|127)\./.test(host) ||
    /^192\.168\./.test(host) ||
    /^169\.254\./.test(host) ||
    /^172\.(1[6-9]|2\d|3[01])\./.test(host);
  return isPrivate || !host.includes(".") ? null : url.href;
}
