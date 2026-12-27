import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { matchReRobeProducts, rerobeHandleFromUrl } from "./rerobe.ts";

const filters = { brands: ["Filippa K", "TOTEME"], materials: ["ull", "silke"], colors: ["svart", "beige"] };
const product = (handle: string, vendor: string, color: string, material: string, available = true) => ({
  handle,
  title: `${handle} title`,
  vendor,
  body_html: `<ul><li>Color: ${color}</li><li>Material: ${material}</li></ul>`,
  variants: [{ available }],
  images: [{ src: "https://example.com/a.jpg" }],
});

Deno.test("ReRobe uses the same brand, material and color filters as Stadsmissionen", () => {
  const result = matchReRobeProducts([
    product("wool-coat", "Filippa K", "Black", "Wool: 80%, Polyamide: 20%"),
    product("silk-shirt", "Toteme", "Beige", "Silk: 100%"),
    product("wrong-brand", "Ganni", "Black", "Wool: 100%"),
    product("wrong-color", "Filippa K", "Red", "Wool: 100%"),
    product("wrong-material", "Filippa K", "Black", "Polyester: 100%"),
    product("sold-out", "Filippa K", "Black", "Wool: 100%", false),
  ], filters, new Set(), 30);
  assertEquals(result.handles, ["wool-coat", "silk-shirt"]);
  assertEquals(result.filtered, 4);
});

Deno.test("ReRobe skips garments already in Products and stops at the weekly maximum", () => {
  const items = ["a", "b", "c", "d"].map((handle) => product(handle, "Filippa K", "Black", "Wool: 100%"));
  const result = matchReRobeProducts(items, filters, new Set(["a"]), 2);
  assertEquals(result.handles, ["b", "c"]);
  assertEquals(result.duplicates, 1);
});

Deno.test("empty material and color lists accept every garment from a chosen brand", () => {
  const result = matchReRobeProducts([{ handle: "x", title: "Dress", vendor: "TOTEME", body_html: null, variants: [{ available: true }], images: [1] }],
    { brands: ["TOTEME"], materials: [], colors: [] }, new Set(), 30);
  assertEquals(result.handles, ["x"]);
});

Deno.test("existing ReRobe purchase links resolve to their handle", () => {
  assertEquals(rerobeHandleFromUrl("https://rerobe.se/sv/products/wool-coat?x=1"), "wool-coat");
  assertEquals(rerobeHandleFromUrl(null), null);
});
