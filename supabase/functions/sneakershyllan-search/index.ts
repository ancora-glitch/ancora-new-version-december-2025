/**
 * Sneakershyllan (sneakershyllan.se) — public Shopify storefront. No API key.
 * Manual, admin-triggered import only; no cron, no Tradera quota usage.
 *
 * The collection products.json endpoint rate-limits server IPs, so we search the public
 * product sitemaps (handle + title) and enrich the best matches via /products/<handle>.json,
 * which also returns SEK prices when the Swedish market cookie is set.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { fetchSneakershyllanProduct, normalizeSneakershyllanShoe, type ShopifyProduct } from "../_shared/sneakershyllan.ts";

const BASE_URL = "https://sneakershyllan.se";
const MAX_ENRICH = 120; // product lookups per search (sitemap also lists sold items)
const MAX_RESULTS = 40;
const CONCURRENCY = 6;
const HEADERS = { "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)" };
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function getText(url: string): Promise<string> {
  for (let attempt = 0; attempt < 3; attempt++) {
    const res = await fetch(url, { headers: HEADERS, signal: AbortSignal.timeout(15000) });
    if (res.status === 429) {
      await res.body?.cancel();
      console.warn(`[SneakershyllanSearch] 429 on ${url}`);
      await sleep(2500 * (attempt + 1));
      continue;
    }
    if (!res.ok) throw new Error(`Sneakershyllan returned HTTP ${res.status}`);
    return await res.text();
  }
  throw new Error("Sneakershyllan is rate limiting requests right now — try again in a minute");
}

type Entry = { handle: string; title: string; lastmod: string };

async function loadSitemapEntries(): Promise<Entry[]> {
  const index = await getText(`${BASE_URL}/sitemap.xml`);
  const maps = [...index.matchAll(/<loc>([^<]*sitemap_products_[^<]*)<\/loc>/g)].map((m) => m[1].replace(/&amp;/g, "&"));
  const xmls: string[] = [];
  for (const u of maps) {
    xmls.push(await getText(u).catch(() => ""));
    await sleep(250);
  }
  const entries: Entry[] = [];
  for (const xml of xmls) {
    for (const block of xml.split("<url>").slice(1)) {
      const handle = block.match(/<loc>[^<]*\/products\/([^<?#]+)<\/loc>/)?.[1];
      if (!handle) continue;
      const title = block.match(/<image:title>([^<]*)<\/image:title>/)?.[1] ?? handle.replace(/-/g, " ");
      entries.push({ handle, title: title.replace(/&amp;/g, "&"), lastmod: block.match(/<lastmod>([^<]*)/)?.[1] ?? "" });
    }
  }
  return entries;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const start = Date.now();
  try {
    const body = await req.json().catch(() => ({}));
    const keywords = String(body.keywords ?? "").trim().toLowerCase().slice(0, 200);
    const includeUnavailable = body.includeUnavailable === true;
    // Preferred path: the admin's browser fetched the public collection JSON (CORS *),
    // because Sneakershyllan rate-limits server IPs on listing endpoints.
    if (Array.isArray(body.products)) {
      const words = keywords ? keywords.split(/\s+/) : [];
      const items = (body.products as ShopifyProduct[]).slice(0, 5000)
        .map((product) => normalizeSneakershyllanShoe(product))
        .filter((item): item is NonNullable<typeof item> => item !== null)
        .filter((i) => includeUnavailable || i.available)
        .filter((i) => {
          const text = `${i.title} ${i.vendor} ${i.productType} ${i.tags.join(" ")}`.toLowerCase();
          return words.every((w) => text.includes(w));
        })
        .slice(0, 200);
      return new Response(
        JSON.stringify({ items, total: items.length, pagesScanned: 0, durationMs: Date.now() - start }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (!keywords) {
      return new Response(JSON.stringify({ error: "Enter a brand or keyword to search", items: [] }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const entries = await loadSitemapEntries();
    const words = keywords.split(/\s+/);
    const matches = entries
      .filter((e) => words.every((w) => `${e.title} ${e.handle.replace(/-/g, " ")}`.toLowerCase().includes(w)))
      .reverse() // sitemaps are ordered by product id, so newest listings come last
      .slice(0, MAX_ENRICH);

    const items: NonNullable<ReturnType<typeof normalizeSneakershyllanShoe>>[] = [];
    for (let i = 0; i < matches.length; i += CONCURRENCY) {
      const chunk = await Promise.all(matches.slice(i, i + CONCURRENCY).map((m) => fetchSneakershyllanProduct(m.handle).catch(() => null)));
      for (const p of chunk) {
        if (!p) continue;
        const item = normalizeSneakershyllanShoe(p);
        if (item && (includeUnavailable || item.available)) items.push(item);
      }
      if (items.length >= MAX_RESULTS) break;
      await sleep(150);
    }
    const filtered = items.slice(0, MAX_RESULTS);

    const durationMs = Date.now() - start;
    console.info("[SneakershyllanSearch]", JSON.stringify({ catalogue: entries.length, matched: matches.length, returned: filtered.length, durationMs }));
    return new Response(
      JSON.stringify({ items: filtered, total: filtered.length, pagesScanned: 0, matched: matches.length, durationMs }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    console.error("[SneakershyllanSearch] Error:", message);
    return new Response(JSON.stringify({ error: message, items: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
