// ReRobe import steps shared by the manual search drawer and the auto-import run.
// ReRobe rate-limits our server but allows browser requests (CORS *), so the admin
// browser reads the public JSON and the backend normalizes it.
import { supabase } from "@/integrations/supabase/client";
import { parseListingFields } from "@/lib/listingParser";
import { translateImport } from "@/lib/translateImport";

interface ReRobeItemDetail {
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

/** Undefined means the storefront could not be read from this browser. */
export async function fetchReRobeProductsInBrowser(): Promise<any[] | undefined> {
  try {
    const all: any[] = [];
    for (let page = 1; page <= 10; page++) {
      const res = await fetch(`https://rerobe.se/collections/women/products.json?limit=250&page=${page}`);
      if (!res.ok) return all.length ? all : undefined;
      const products = ((await res.json()).products as any[]) || [];
      if (products.length === 0) break;
      all.push(...products);
    }
    return all;
  } catch {
    return undefined;
  }
}

async function fetchReRobeItemInBrowser(handle: string): Promise<unknown | undefined> {
  try {
    const res = await fetch(`https://rerobe.se/products/${encodeURIComponent(handle)}.json`);
    if (!res.ok) return undefined;
    return (await res.json()).product ?? undefined;
  } catch {
    return undefined;
  }
}

/** Fetches one ReRobe garment and builds the draft input; null when its details cannot be read. */
export async function buildReRobeImportInput(handle: string) {
  let detail: ReRobeItemDetail | null = null;
  try {
    const { data, error } = await supabase.functions.invoke("rerobe-item", {
      body: { handle, product: await fetchReRobeItemInBrowser(handle) },
    });
    if (error) console.error("rerobe-item error:", error);
    else detail = data?.item || null;
  } catch (err) {
    console.error("rerobe-item exception:", err);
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
      marketplace: "rerobe",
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
