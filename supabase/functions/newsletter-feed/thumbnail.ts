type Enclosure = { "@_url"?: string };

export function thumbnail(enclosure: Enclosure | Enclosure[] | undefined, html?: string): string | null {
  for (const entry of Array.isArray(enclosure) ? enclosure : [enclosure]) {
    const url = entry?.["@_url"]?.trim();
    if (url) return url;
  }
  if (typeof html !== "string") return null;
  return html.match(/<img\b[^>]*?\ssrc\s*=\s*(["'])(.*?)\1/i)?.[2]?.trim() || null;
}