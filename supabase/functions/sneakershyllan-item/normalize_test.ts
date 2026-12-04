import { assertEquals } from "jsr:@std/assert@1";
import { fromStorefrontJs, normalizeSneakershyllan } from "../_shared/sneakershyllan.ts";

const js = {
  id: 1, title: "Nike Dunk Low", handle: "nike-dunk-low", description: "", vendor: "Nike", type: "", tags: ["Sneakers"],
  options: [{ name: "Size", position: 1 }, { name: "Condition", position: 2 }],
  variants: [
    { option1: "EU 42", option2: "New", option3: null, available: false, price: 199900 },
    { option1: "EU 43", option2: "Very Good", option3: null, available: true, price: 99900 },
  ],
  images: ["//cdn.shopify.com/a.jpg"],
};

Deno.test("uses the first available variant for size, condition and SEK price", () => {
  const item = normalizeSneakershyllan(fromStorefrontJs(js));
  assertEquals(item.size, "EU 43");
  assertEquals(item.condition, "Excellent");
  assertEquals(item.price, 999);
  assertEquals(item.available, true);
  assertEquals(item.primaryImage, "https://cdn.shopify.com/a.jpg");
  assertEquals(item.productUrl, "https://sneakershyllan.se/sv/products/nike-dunk-low");
});

Deno.test("marks product sold out when no variant is available", () => {
  const item = normalizeSneakershyllan(fromStorefrontJs({ ...js, variants: [{ ...js.variants[0] }] }));
  assertEquals(item.available, false);
});
