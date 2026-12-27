// ReRobe candidates for the shared auto-import filters. The admin browser sends the public
// Shopify products (ReRobe rate-limits server IPs); this module only decides which ones match.
import { matchedBrand, matchesColor, matchesMaterial } from "./rules.ts";

export interface ReRobeRawProduct {
  handle: string;
  title: string;
  vendor?: string | null;
  body_html?: string | null;
  variants?: { available?: boolean }[];
  images?: unknown[];
}

export interface ReRobeFilters { brands: string[]; materials: string[]; colors: string[] }

// ReRobe stores attributes as "Key: value" list items in body_html.
export function rerobeField(bodyHtml: string | null | undefined, key: string): string | null {
  if (!bodyHtml) return null;
  const text = bodyHtml.replace(/<\/(?:li|p)>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
  const match = text.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*([^\\n]+)`, "i"));
  return match?.[1].replace(/\s+/g, " ").trim() || null;
}

export function rerobeHandleFromUrl(url: string | null | undefined): string | null {
  return url?.match(/\/products\/([^/?#]+)/)?.[1] ?? null;
}

export function matchReRobeProducts(
  products: ReRobeRawProduct[],
  filters: ReRobeFilters,
  existingHandles: Set<string>,
  limit: number,
) {
  const summary = { handles: [] as string[], inspected: 0, duplicates: 0, filtered: 0 };
  const seen = new Set<string>();
  for (const product of products) {
    if (summary.handles.length >= limit) break;
    if (seen.has(product.handle)) continue;
    seen.add(product.handle);
    summary.inspected++;
    if (existingHandles.has(product.handle)) {
      summary.duplicates++;
      continue;
    }
    const material = rerobeField(product.body_html, "Material")?.replace(/:\s*\d+\s*%/g, "") ?? null;
    const matches = product.variants?.some((variant) => variant.available) &&
      (product.images?.length ?? 0) > 0 &&
      matchedBrand(product.title, product.vendor ?? null, filters.brands) &&
      matchesMaterial(material, filters.materials) &&
      matchesColor(rerobeField(product.body_html, "Color"), filters.colors);
    if (matches) summary.handles.push(product.handle);
    else summary.filtered++;
  }
  return summary;
}
