// Sneakershyllan stores size and condition as Shopify variant options
// (e.g. "Size" / "Condition", or Swedish "Storlek" / "Skick").
export interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string | null;
  vendor: string;
  product_type: string;
  tags: string[] | string;
  variants: Array<{ option1: string | null; option2: string | null; option3: string | null; available: boolean; price: string }>;
  images: Array<{ src: string; position: number }>;
  options: Array<{ name: string; position: number }>;
  updated_at?: string | null;
}

const SIZE_OPTION = /size|storlek/i;
const CONDITION_OPTION = /condition|skick/i;

function stripHtml(html: string | null): string | null {
  if (!html) return null;
  const t = html.replace(/<\/p>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&")
    .split("\n").map((l) => l.replace(/\s+/g, " ").trim()).filter(Boolean).join("\n");
  return t || null;
}

function normalizeCondition(raw: string | null): string | null {
  if (!raw) return null;
  const v = raw.trim();
  const l = v.toLowerCase();
  if (l === "ny" || l === "new") return "New";
  if (l === "very good") return "Excellent";
  const score = l.match(/(?:skick|condition)?\s*([\d.,]+)\s*\/\s*10/);
  if (score) return `${score[1].replace(",", ".")}/10`;
  return v.charAt(0).toUpperCase() + v.slice(1).toLowerCase();
}

export function normalizeSneakershyllan(raw: ShopifyProduct) {
  const p = { ...raw, tags: Array.isArray(raw.tags) ? raw.tags : String(raw.tags || "").split(",").map((t) => t.trim()).filter(Boolean) };
  const optionIndex = (re: RegExp) => {
    const o = (p.options || []).find((x) => re.test(x.name));
    return o ? o.position : null;
  };
  const sizeIdx = optionIndex(SIZE_OPTION);
  const condIdx = optionIndex(CONDITION_OPTION);
  const variant = p.variants.find((v) => v.available) ?? p.variants[0];
  const opt = (idx: number | null) =>
    idx && variant ? ((variant as Record<string, unknown>)[`option${idx}`] as string | null) ?? null : null;
  const price = variant ? parseFloat(variant.price) : NaN;
  const images = [...(p.images || [])].sort((a, b) => a.position - b.position).map((i) => i.src);
  const description = stripHtml(p.body_html);
  const lines = description?.split("\n") ?? [];
  // Colour line on Sneakershyllan looks like "Kräm/Grå/Blå" (second line of the description).
  const color = lines.find((l) => /^[A-Za-zÅÄÖåäö]+(\s*\/\s*[A-Za-zÅÄÖåäö]+)+$/.test(l)) ?? null;
  const productType =
    p.product_type ||
    (p.tags.includes("Sneakers") ? "Sneakers" : p.tags.find((t) => !["Shop All", "Streetwear", p.vendor].includes(t)) || "");

  return {
    external_id: p.handle,
    handle: p.handle,
    title: p.title,
    description,
    price: Number.isFinite(price) ? price : null,
    currency: "SEK",
    primaryImage: images[0] ?? null,
    imageCount: images.length,
    images,
    brand: p.vendor,
    vendor: p.vendor,
    productType,
    size: opt(sizeIdx),
    condition: normalizeCondition(opt(condIdx)),
    color,
    material: null as string | null,
    available: p.variants.some((v) => v.available !== false),
    productUrl: `https://sneakershyllan.se/sv/products/${p.handle}`,
    tags: p.tags,
  };
}

// Convert the storefront /products/<handle>.js payload (has per-variant availability,
// prices in öre) into the products.json shape the normalizer expects.
// deno-lint-ignore no-explicit-any
export function fromStorefrontJs(js: any): ShopifyProduct {
  const abs = (u: string) => (u.startsWith("//") ? `https:${u}` : u);
  return {
    id: js.id,
    title: js.title,
    handle: js.handle,
    body_html: js.description ?? null,
    vendor: js.vendor,
    product_type: js.type ?? "",
    tags: js.tags ?? [],
    // deno-lint-ignore no-explicit-any
    variants: (js.variants ?? []).map((v: any) => ({
      option1: v.option1, option2: v.option2, option3: v.option3,
      available: v.available === true,
      price: (Number(v.price) / 100).toFixed(2),
    })),
    images: (js.images ?? []).map((src: string, i: number) => ({ src: abs(src), position: i + 1 })),
    // deno-lint-ignore no-explicit-any
    options: (js.options ?? []).map((o: any) => ({ name: o.name, position: o.position })),
  };
}

export async function fetchSneakershyllanProduct(handle: string): Promise<ShopifyProduct | null> {
  const res = await fetch(`https://sneakershyllan.se/sv/products/${handle}.js`, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)",
      Cookie: "localization=SE; cart_currency=SEK",
    },
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) {
    await res.body?.cancel();
    return null;
  }
  return fromStorefrontJs(await res.json());
}
