// Sneakershyllan candidates for its own saved auto-import filters. The admin browser sends the
// public Shopify products (server IPs get 429); this module only decides which ones match.
// The shop has no colour or material fields, so both are read from title, description and tags.
import { hasAvailableSneakershyllanShoeSize, SNEAKERSHYLLAN_MAX_SHOE_SIZE, SNEAKERSHYLLAN_MIN_SHOE_SIZE } from "../_shared/sneakershyllan.ts";
import { matchedBrand, matchesColor, matchesMaterial } from "./rules.ts";

export interface SneakershyllanRawProduct {
  handle: string;
  title: string;
  vendor?: string | null;
  body_html?: string | null;
  tags?: string[];
  variants?: { title?: string | null; option1?: string | null; option2?: string | null; option3?: string | null; available?: boolean }[];
  options?: { name: string; position: number }[];
  images?: unknown[];
}

export interface SneakershyllanFilters { brands: string[]; materials: string[]; colors: string[] }

export function matchSneakershyllanProducts(
  products: SneakershyllanRawProduct[],
  filters: SneakershyllanFilters,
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
    const text = [product.title, (product.body_html ?? "").replace(/<[^>]*>/g, " "), (product.tags ?? []).join(", ")].join("\n");
    const matches = hasAvailableSneakershyllanShoeSize(product, SNEAKERSHYLLAN_MIN_SHOE_SIZE, SNEAKERSHYLLAN_MAX_SHOE_SIZE) &&
      (product.images?.length ?? 0) > 0 &&
      matchedBrand(product.title, product.vendor ?? null, filters.brands) &&
      matchesMaterial(text, filters.materials) &&
      matchesColor(text, filters.colors, true);
    if (matches) summary.handles.push(product.handle);
    else summary.filtered++;
  }
  return summary;
}
