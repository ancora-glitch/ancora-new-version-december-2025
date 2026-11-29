/**
 * ReRobe (rerobe.se) — public Shopify JSON, women collection only. No API key.
 * Manual, admin-triggered import only; no cron, no Tradera quota usage.
 */

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

const BASE_URL = "https://rerobe.se";
const MAX_PAGES = 10;
const PAGE_SIZE = 250;
const DELAY_MS = 500;

interface ShopifyProduct {
  id: number;
  title: string;
  handle: string;
  body_html: string | null;
  vendor: string;
  product_type: string;
  tags: string[];
  variants: Array<{
    id: number;
    title: string;
    option1: string | null;
    option2: string | null;
    option3: string | null;
    available: boolean;
    price: string;
  }>;
  images: Array<{ src: string; position: number }>;
  options: Array<{ name: string; values: string[] }>;
  published_at: string | null;
  updated_at: string | null;
}

interface NormalizedItem {
  external_id: string;
  handle: string;
  title: string;
  price: number | null;
  currency: string;
  primaryImage: string | null;
  imageCount: number;
  brand: string;
  vendor: string;
  productType: string;
  size: string | null;
  color: string | null;
  material: string | null;
  available: boolean;
  productUrl: string;
  tags: string[];
}

function extractOption(product: ShopifyProduct, optionName: string): string | null {
  const opt = product.options.find(
    (o) => o.name.toLowerCase() === optionName.toLowerCase()
  );
  if (!opt || opt.values.length === 0) return null;
  const val = opt.values[0];
  if (val.toLowerCase() === "default title" || val.toLowerCase() === "default") return null;
  return val;
}

function normalizeProduct(product: ShopifyProduct): NormalizedItem {
  const variant = product.variants[0];
  const allAvailable = product.variants.some((v) => v.available);
  const price = variant ? parseFloat(variant.price) : null;
  const sortedImages = [...product.images].sort((a, b) => a.position - b.position);

  return {
    external_id: product.handle,
    handle: product.handle,
    title: product.title,
    price: price && !isNaN(price) ? price : null,
    currency: "SEK",
    primaryImage: sortedImages[0]?.src || null,
    imageCount: product.images.length,
    brand: product.vendor,
    vendor: product.vendor,
    productType: rerobeField(product.body_html, "Type") || product.product_type,
    size: rerobeField(product.body_html, "Label size"),
    color: rerobeField(product.body_html, "Color"),
    material: rerobeMaterial(product.body_html),
    available: allAvailable,
    productUrl: `${BASE_URL}/sv/products/${product.handle}`,
    tags: product.tags,
  };
}

function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

const PATHS = ["/collections/women/products.json", "/sv/collections/women/products.json"];
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)",
  "Accept": "application/json",
};

async function fetchPage(page: number): Promise<ShopifyProduct[]> {
  for (const path of PATHS) {
    for (let attempt = 0; attempt < 3; attempt++) {
      const url = `${BASE_URL}${path}?limit=${PAGE_SIZE}&page=${page}`;
      console.info(`[ReRobeSearch] Fetching page ${page} (attempt ${attempt + 1}): ${url}`);
      const controller = new AbortController();
      const timeout = setTimeout(() => controller.abort(), 15000);
      try {
        const response = await fetch(url, { signal: controller.signal, headers: HEADERS });
        if (response.status === 429) {
          await response.body?.cancel();
          const wait = 1500 * (attempt + 1);
          console.warn(`[ReRobeSearch] 429 on ${path}, waiting ${wait}ms`);
          await sleep(wait);
          continue;
        }
        if (!response.ok) {
          console.error(`[ReRobeSearch] HTTP ${response.status} on ${path}`);
          break;
        }
        const data = await response.json();
        return (data.products as ShopifyProduct[]) || [];
      } catch (err: any) {
        console.warn(`[ReRobeSearch] Fetch error on ${path}: ${err.message}`);
        break;
      } finally {
        clearTimeout(timeout);
      }
    }
  }
  throw new Error("ReRobe is rate limiting requests right now — try again in a minute");
}

async function fetchAllProducts(maxPages: number): Promise<{ products: ShopifyProduct[]; pages: number }> {
  const all: ShopifyProduct[] = [];
  let page = 1;
  for (; page <= maxPages; page++) {
    const products = await fetchPage(page);
    if (products.length === 0) break;
    all.push(...products);
    
    await sleep(DELAY_MS);
  }
  return { products: all, pages: page };
}


// ReRobe stores attributes as "Key: value" list items in body_html.
function rerobeField(bodyHtml: string | null, key: string): string | null {
  if (!bodyHtml) return null;
  const text = bodyHtml.replace(/<\/(?:li|p)>/gi, "\n").replace(/<[^>]*>/g, " ").replace(/&amp;/g, "&").replace(/&nbsp;/g, " ");
  const m = text.match(new RegExp(`(?:^|\\n)\\s*${key}:\\s*([^\\n]+)`, "i"));
  const v = m?.[1].replace(/\s+/g, " ").trim();
  return v ? v : null;
}
function rerobeMaterial(bodyHtml: string | null): string | null {
  return rerobeField(bodyHtml, "Material")?.replace(/:\s*\d+\s*%/g, "").trim() || null;
}
function rerobeCondition(bodyHtml: string | null): string | null {
  return rerobeField(bodyHtml, "Condition")?.replace(/\s*condition\s*$/i, "").trim() || null;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  const startTime = Date.now();
  const log: Record<string, unknown> = { function: "rerobe-search" };

  try {
    const body = await req.json().catch(() => ({}));
    const filterKeywords = ((body.keywords as string) || "").trim().toLowerCase();
    const includeUnavailable = body.includeUnavailable ?? true;
    const maxPages = Math.min((body.maxPages as number) ?? MAX_PAGES, MAX_PAGES);

    // Prefer products fetched by the admin's browser: ReRobe's storefront rate-limits our server IPs.
    const { products, pages } = Array.isArray(body.products)
      ? { products: (body.products as ShopifyProduct[]).slice(0, PAGE_SIZE * MAX_PAGES), pages: 0 }
      : await fetchAllProducts(maxPages);
    const normalized = products.map((p) => normalizeProduct(p));

    let filtered = normalized;
    if (filterKeywords) {
      const words = filterKeywords.split(/\s+/);
      filtered = filtered.filter((item) => {
        const searchText = `${item.title} ${item.vendor} ${item.productType} ${item.tags.join(" ")}`.toLowerCase();
        return words.every((w) => searchText.includes(w));
      });
    }

    if (!includeUnavailable) {
      filtered = filtered.filter((item) => item.available);
    }

    const durationMs = Date.now() - startTime;
    log.pages_fetched = pages;
    log.total_products = normalized.length;
    log.filtered_count = filtered.length;
    log.duration_ms = durationMs;
    console.info("[ReRobeSearch]", JSON.stringify(log));

    return new Response(
      JSON.stringify({
        items: filtered,
        total: filtered.length,
        pagesScanned: pages,
        durationMs,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    log.error = err.message;
    log.duration_ms = Date.now() - startTime;
    console.error("[ReRobeSearch] Error:", JSON.stringify(log));

    return new Response(
      JSON.stringify({ error: err.message, items: [] }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
