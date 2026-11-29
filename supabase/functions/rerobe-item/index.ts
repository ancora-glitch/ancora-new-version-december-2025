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

interface ShopifyProductFull {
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
    compare_at_price: string | null;
  }>;
  images: Array<{ src: string; position: number; width: number; height: number }>;
  options: Array<{ name: string; position: number; values: string[] }>;
  published_at: string | null;
  updated_at: string | null;
}

// UNVERIFIED against ReRobe's full vocabulary — tune after a dry-run.
// Values mirror display labels used elsewhere (capitalized) so they match the
// existing condition_text column shape. Unknown strings stay null.
const CONDITION_MAP: Record<string, string> = {
  "excellent": "Excellent",
  "very good": "Very good",
  "good": "Good",
  "fair": "Fair",
  "poor": "Poor",
};

function stripHtml(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, " ")
    .trim();
}

function extractOption(product: ShopifyProductFull, optionName: string): string | null {
  const opt = product.options.find(
    (o) => o.name.toLowerCase() === optionName.toLowerCase()
  );
  if (!opt || opt.values.length === 0) return null;
  const val = opt.values[0];
  if (val.toLowerCase() === "default title" || val.toLowerCase() === "default") return null;
  return val;
}

function extractConditionFromHtml(bodyHtml: string | null): string | null {
  if (!bodyHtml) return null;
  const text = stripHtml(bodyHtml);
  const match = text.match(/Condition:\s*([A-Za-z ]+?)(?:[-–•.,;]|$)/i);
  if (!match) return null;
  const raw = match[1].trim().toLowerCase();
  const mapped = CONDITION_MAP[raw];
  if (!mapped) {
    console.warn(`[ReRobeItem] Unmapped condition string: "${raw}" — left null`);
    return null;
  }
  return mapped;
}

function extractEraFromHtml(bodyHtml: string | null): string | null {
  if (!bodyHtml) return null;
  const text = stripHtml(bodyHtml);
  const eraMatch = text.match(/Era:[\s\S]{0,30}?(\d{4}'?s?)/i);
  return eraMatch ? eraMatch[1] : null;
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

  try {
    const body = await req.json();
    const handle = body.handle as string;

    if (!handle) {
      return new Response(
        JSON.stringify({ error: "handle is required" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const url = `${BASE_URL}/products/${handle}.json`;
    let response: Response;
    if (body.product) {
      // Raw product fetched by the admin's browser (server IPs are rate-limited by ReRobe).
      response = new Response(JSON.stringify({ product: body.product }), { status: 200 });
    } else {
    console.info(`[ReRobeItem] Fetching: ${url}`);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15000);

    try {
      response = await fetch(url, {
        signal: controller.signal,
        headers: { "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)" },
      });
    } catch (fetchErr: any) {
      clearTimeout(timeout);
      if (fetchErr.name === "AbortError") {
        return new Response(
          JSON.stringify({ error: "Request timed out" }),
          { status: 504, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      throw fetchErr;
    } finally {
      clearTimeout(timeout);
    }
    }

    if (response.status === 404) {
      return new Response(
        JSON.stringify({ error: "Product not found", handle }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    if (!response.ok) {
      return new Response(
        JSON.stringify({ error: `HTTP ${response.status}` }),
        { status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const product = data.product as ShopifyProductFull;

    if (!product) {
      return new Response(
        JSON.stringify({ error: "No product data in response" }),
        { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const variant = product.variants[0];
    const allAvailable = product.variants.some((v) => v.available !== false);
    const price = variant ? parseFloat(variant.price) : null;
    const description = product.body_html ? stripHtml(product.body_html) : null;
    const condition = rerobeCondition(product.body_html);
    const era = extractEraFromHtml(product.body_html);

    const item = {
      external_id: product.handle,
      shopify_id: product.id,
      title: product.title,
      handle: product.handle,
      description,
      descriptionHtml: product.body_html,
      price: price && !isNaN(price) ? price : null,
      currency: "SEK",
      brand: product.vendor,
      vendor: product.vendor,
      productType: rerobeField(product.body_html, "Type") || product.product_type,
      tags: product.tags,
      size: rerobeField(product.body_html, "Label size"),
      color: rerobeField(product.body_html, "Color"),
      material: rerobeMaterial(product.body_html),
      condition,
      era,
      available: allAvailable,
      images: product.images
        .sort((a, b) => a.position - b.position)
        .map((img) => img.src),
      productUrl: `${BASE_URL}/sv/products/${product.handle}`,
      updatedAt: product.updated_at,
    };

    console.info("[ReRobeItem]", {
      handle: product.handle,
      images: item.images.length,
      available: item.available,
      hasDescription: !!description,
      condition: item.condition,
    });

    return new Response(
      JSON.stringify({ item }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (err: any) {
    console.error("[ReRobeItem] Error:", err.message);
    return new Response(
      JSON.stringify({ error: err.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
