import { assertEquals } from "https://deno.land/std@0.224.0/assert/mod.ts";
import { matchSneakershyllanProducts } from "./sneakershyllan.ts";

const product = (handle: string, title: string, vendor: string, available = true, size = "EU 40") => ({
  handle,
  title,
  vendor,
  body_html: "",
  tags: ["Shop All"],
  options: [{ name: "Size", position: 1 }],
  variants: [{ available, option1: size }],
  images: [{ src: "https://example.com/a.jpg" }],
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

Deno.test("Sneakershyllan only matches available adult shoes in EU sizes 35–41", () => {
  const clothing = {
    ...product("clothing", "Nike Club Sweatshirt", "Nike"),
    options: [{ name: "Clothing Size", position: 1 }],
    variants: [{ available: true, option1: "Medium" }],
  };
  const result = matchSneakershyllanProducts([
    product("size-35", "Nike Dunk", "Nike", true, "EU 35"),
    product("size-41", "Nike Dunk", "Nike", true, "EU 41"),
    product("size-34", "Nike Dunk", "Nike", true, "EU 34"),
    product("size-415", "Nike Dunk", "Nike", true, "EU 41,5"),
    product("size-42", "Nike Dunk", "Nike", true, "EU 42"),
    product("sold-out-40", "Nike Dunk", "Nike", false, "EU 40"),
    product("child-38", "Nike Dunk (GS)", "Nike", true, "EU 38"),
    clothing,
  ], { brands: ["Nike"], materials: [], colors: [] }, new Set(), 30);
  assertEquals(result.handles, ["size-35", "size-41"]);
  assertEquals(result.filtered, 6);
});
