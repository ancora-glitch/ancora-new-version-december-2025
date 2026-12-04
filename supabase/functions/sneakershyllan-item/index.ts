/**
 * Sneakershyllan single product lookup — public Shopify JSON. Manual admin import only.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { normalizeSneakershyllan, type ShopifyProduct } from "../_shared/sneakershyllan.ts";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const handle = String(body.handle ?? "");
    if (!/^[a-z0-9][a-z0-9-]{0,200}$/i.test(handle)) return json({ error: "Valid handle is required" }, 400);

    const res = await fetch(`https://sneakershyllan.se/sv/products/${handle}.json`, {
      headers: { "User-Agent": "Mozilla/5.0 (compatible; Ancora-Import/1.0; +https://ancoraedit.com)", Cookie: "localization=SE; cart_currency=SEK" },
      signal: AbortSignal.timeout(15000),
    });
    if (res.status === 404) return json({ error: "Product not found", handle }, 404);
    if (!res.ok) return json({ error: `HTTP ${res.status}` }, 502);
    const product = (await res.json()).product as ShopifyProduct | undefined;
    if (!product) return json({ error: "No product data" }, 404);
    return json({ item: normalizeSneakershyllan(product) });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});
