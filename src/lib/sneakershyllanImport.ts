// Sneakershyllan import steps shared by the manual search drawer and the auto-import run.
// Sneakershyllan rate-limits our server on listing endpoints but allows browser requests
// (CORS *), so the admin browser reads the public JSON and the backend normalizes it.
import { supabase } from "@/integrations/supabase/client";
import { parseListingFields } from "@/lib/listingParser";
import { translateImport } from "@/lib/translateImport";

interface SneakershyllanItemDetail {
  title: string;
  description: string | null;
  price: number | null;
  currency: string;
  brand: string;
  vendor: string;
  productType: string;
  tags: string[];
  size: string | null;
  color: string | null;
  material: string | null;
  condition: string | null;
  era: string | null;
  available: boolean;
  images: string[];
  productUrl: string;
}

type RawProduct = { title?: string; vendor?: string; product_type?: string; tags?: string[] };
const searchText = (p: RawProduct) =>
  `${p.title ?? ""} ${p.vendor ?? ""} ${p.product_type ?? ""} ${(p.tags ?? []).join(" ")}`.toLowerCase();

/**
 * Reads the shop and keeps only products that match, so the backend request stays small:
 * every keyword for a search, or any of the brands for an auto-import run.
 * Undefined means the storefront could not be read from this browser.
 */
export async function fetchSneakershyllanProductsInBrowser(
  keywords: string,
  anyOfBrands?: string[],
): Promise<any[] | undefined> {
  const words = keywords.toLowerCase().split(/\s+/).filter(Boolean);
  const brands = (anyOfBrands ?? []).map((brand) => brand.toLowerCase().trim()).filter(Boolean);
  const matches = (p: RawProduct) => {
    const text = searchText(p);
    return words.every((w) => text.includes(w)) && (brands.length === 0 || brands.some((b) => text.includes(b)));
  };
  try {
    const all: any[] = [];
    for (let page = 1; page <= 20; page++) {
      const res = await fetch(`https://sneakershyllan.se/sv/collections/shop-all/products.json?limit=250&page=${page}`);
      if (!res.ok) return all.length ? all : undefined;
      const products = ((await res.json()).products as RawProduct[]) || [];
      all.push(...products.filter(matches));
      if (products.length < 250) break;
    }
    return all;
  } catch {
    return undefined;
  }
}

async function fetchSneakershyllanItemInBrowser(handle: string): Promise<unknown | undefined> {
  try {
    const res = await fetch(`https://sneakershyllan.se/sv/products/${encodeURIComponent(handle)}.js`);
    if (!res.ok) return undefined;
    return await res.json();
  } catch {
    return undefined;
  }
}

/** Fetches one Sneakershyllan garment and builds the draft input; null when its details cannot be read. */
export async function buildSneakershyllanImportInput(handle: string) {
  let detail: SneakershyllanItemDetail | null = null;
  try {
    // Server lookup first: it pins the Swedish market so the price is always SEK.
    let { data, error } = await supabase.functions.invoke("sneakershyllan-item", { body: { handle } });
    if (error || !data?.item) {
      ({ data, error } = await supabase.functions.invoke("sneakershyllan-item", {
        body: { handle, product: await fetchSneakershyllanItemInBrowser(handle) },
      }));
    }
    if (error) console.error("sneakershyllan-item error:", error);
    else detail = data?.item || null;
  } catch (err) {
    console.error("sneakershyllan-item exception:", err);
  }
  if (!detail) return null;

  const images = detail.images;
  const parsed = parseListingFields({
    title: detail.title,
    description: detail.description || "",
    apiBrand: detail.brand,
    apiSize: detail.size || undefined,
    apiColor: detail.color || undefined,
    apiMaterial: detail.material || undefined,
    conditionEnum: undefined,
    images,
  });

  const description =
    detail.description ||
    `${detail.title}. ${detail.vendor}${detail.size ? `, Size: ${detail.size}` : ""}${detail.material ? `, Material: ${detail.material}` : ""}${detail.condition ? `, Condition: ${detail.condition}` : ""}`;

  const tx = await translateImport({
    title: detail.title,
    description,
    condition: detail.condition || parsed.condition_text || undefined,
    material: detail.material || parsed.material_text || undefined,
    size: detail.size || parsed.size_text || undefined,
    brand: detail.brand,
    sourceRef: handle,
  });

  return {
    available: detail.available,
    input: {
      marketplace: "sneakershyllan",
      source_ref: handle,
      source_url: detail.productUrl,
      affiliate_url: detail.productUrl,
      title: detail.title,
      title_original: detail.title,
      title_en: tx.title_en,
      description,
      description_original: description,
      description_en: tx.description_en,
      language: tx.language,
      translated_at: tx.translated_at,
      brand: detail.brand,
      size: detail.size || parsed.size_text || null,
      color: detail.color || parsed.color_text || null,
      material: detail.material || parsed.material_text || null,
      condition: detail.condition || parsed.condition_text || null,
      price: detail.price,
      currency: detail.currency,
      primary_image: images[0] || null,
      images,
      category_id: null,
      provenance: detail.vendor,
      condition_enum: null,
      signals: {
        keywords: detail.tags,
        colors: detail.color ? [detail.color] : [],
        era: detail.era,
        material: detail.material,
        vibe: null,
        productType: detail.productType,
      },
    },
  };
}
