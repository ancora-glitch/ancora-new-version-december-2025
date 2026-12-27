import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { matchSneakershyllanProducts } from "./sneakershyllan.ts";

const product = (handle: string, title: string, vendor: string, available = true) => ({
  handle, title, vendor, body_html: "", tags: ["Shop All"], variants: [{ available }], images: [{ src: "https://example.com/a.jpg" }],
});
const filters = { brands: ["Nike", "Stussy"], materials: ["mocka"], colors: ["grå", "svart"] };

Deno.test("Sneakershyllan filters brand, material and color from the title", () => {
  const result = matchSneakershyllanProducts([
    product("dunk-grey", "Nike Dunk Low Grey Suede", "Nike"),
    product("stussy-black", "Stussy Black Suede Jacket", "Other"),
    product("graphic", "Nike Graphic Suede Tee", "Nike"),
    product("no-material", "Nike Dunk Low Black", "Nike"),
    product("wrong-brand", "Adidas Samba Black Suede", "Adidas"),
    product("sold-out", "Nike Dunk Black Suede", "Nike", false),
  ], filters, new Set(), 30);
  assertEquals(result.handles, ["dunk-grey", "stussy-black"]);
  assertEquals(result.filtered, 4);
});

Deno.test("Sneakershyllan skips garments already in Products and stops at the maximum", () => {
  const items = ["a", "b", "c", "d"].map((handle) => product(handle, "Nike Dunk", "Nike"));
  const result = matchSneakershyllanProducts(items, { brands: ["Nike"], materials: [], colors: [] }, new Set(["a"]), 2);
  assertEquals(result.handles, ["b", "c"]);
  assertEquals(result.duplicates, 1);
});
