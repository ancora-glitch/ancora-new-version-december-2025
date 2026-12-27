/**
 * Sneakershyllan single product lookup — public Shopify JSON. Manual admin import only.
 */
import { corsHeaders } from "npm:@supabase/supabase-js@2/cors";
import { fetchSneakershyllanProduct, fromStorefrontJs, normalizeSneakershyllanShoe } from "../_shared/sneakershyllan.ts";

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  try {
    const body = await req.json().catch(() => ({}));
    const handle = String(body.handle ?? "");
    if (!/^[a-z0-9][a-z0-9-]{0,200}$/i.test(handle)) return json({ error: "Valid handle is required" }, 400);

    // Raw /products/<handle>.js fetched by the admin's browser, else fetch server-side.
    const product = body.product && typeof body.product === "object"
      ? fromStorefrontJs(body.product)
      : await fetchSneakershyllanProduct(handle);
    if (!product) return json({ error: "Product not found", handle }, 404);
    const item = normalizeSneakershyllanShoe(product);
    if (!item) return json({ error: "No eligible adult shoe size in EU 35–41", handle }, 422);
    return json({ item });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : String(err) }, 500);
  }
});
