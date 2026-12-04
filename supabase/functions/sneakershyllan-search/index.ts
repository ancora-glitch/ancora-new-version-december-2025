/**
 * Sneakershyllan (sneakershyllan.se) — public Shopify JSON, shop-all collection. No API key.
 * Manual, admin-triggered import only; no cron, no Tradera quota usage.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { normalizeSneakershyllan, type ShopifyProduct } from "../_shared/sneakershyllan.ts";

const BASE_URL = "https://sneakershyllan.se";
const MAX_PAGES = 25;
const PAGE_SIZE = 100;
const HEADERS = {
  "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)",
  Accept: "application/json",
  // Force the Swedish market so prices come back in SEK regardless of server region.
  Cookie: "localization=SE; cart_currency=SEK",
};
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function fetchPage(page: number): Promise<ShopifyProduct[]> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(`${BASE_URL}/sv/collections/shop-all/products.json?limit=${PAGE_SIZE}&page=${page}`, {
      headers: HEADERS,
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 429) {
      await res.body?.cancel();
      await sleep(1500 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Sneakershyllan returned HTTP ${res.status}`);
    return ((await res.json()).products as ShopifyProduct[]) || [];
  }
  throw new Error("Sneakershyllan is rate limiting requests right now — try again in a minute");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const start = Date.now();
  try {
    const body = await req.json().catch(() => ({}));
    const keywords = String(body.keywords ?? "").trim().toLowerCase().slice(0, 200);
    const includeUnavailable = body.includeUnavailable === true;

    // Sequential, polite paging: Sneakershyllan rate-limits bursts from server IPs.
    const products: ShopifyProduct[] = [];
    let pages = 0;
    let partial = false;
    for (let page = 1; page <= MAX_PAGES; page++) {
      let batch: ShopifyProduct[];
      try {
        batch = await fetchPage(page);
      } catch (e) {
        if (products.length === 0) throw e;
        partial = true;
        break;
      }
      pages = page;
      products.push(...batch);
      if (batch.length < PAGE_SIZE) break;
      await sleep(700);
    }

    let items = products.map(normalizeSneakershyllan);
    if (keywords) {
      const words = keywords.split(/\s+/);
      items = items.filter((i) => {
        const text = `${i.title} ${i.vendor} ${i.productType} ${i.tags.join(" ")}`.toLowerCase();
        return words.every((w) => text.includes(w));
      });
    }
    if (!includeUnavailable) items = items.filter((i) => i.available);
    items = items.slice(0, 200);

    const durationMs = Date.now() - start;
    console.info("[SneakershyllanSearch]", JSON.stringify({ pages, total: products.length, filtered: items.length, durationMs }));
    return new Response(JSON.stringify({ items, total: items.length, pagesScanned: pages, partial, durationMs }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[SneakershyllanSearch] Error:", message);
    return new Response(JSON.stringify({ error: message, items: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
