import { assertEquals } from "jsr:@std/assert@1";
import { fromStorefrontJs, normalizeSneakershyllan, normalizeSneakershyllanShoe } from "../_shared/sneakershyllan.ts";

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

Deno.test("shoe import selects an available adult variant within EU 35–41", () => {
  const item = normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    variants: [
      { ...js.variants[0], option1: "EU 42", available: true, price: 119900 },
      { ...js.variants[0], option1: "EU 41", available: true, price: 89900 },
      { ...js.variants[0], option1: "EU 43", available: true, price: 79900 },
      { ...js.variants[0], option1: "EU 34", available: true, price: 49900 },
    ],
  }));
  assertEquals(item?.size, "EU 41");
  assertEquals(item?.price, 899);
});

Deno.test("shoe import rejects child shoes, out-of-range sizes and non-shoe size options", () => {
  assertEquals(normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    variants: [{ ...js.variants[0], option1: "EU 34", available: true }],
  })), null);
  assertEquals(normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    variants: [{ ...js.variants[0], option1: "EU 41,5", available: true }],
  })), null);
  assertEquals(normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    title: "Nike Dunk Low (GS)",
    variants: [{ ...js.variants[0], option1: "EU 38", available: true }],
  })), null);
  assertEquals(normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    options: [{ name: "Clothing Size", position: 1 }],
    variants: [{ ...js.variants[0], option1: "Large", available: true }],
  })), null);
});

Deno.test("shoe import understands fractional EU sizes within the limit", () => {
  const item = normalizeSneakershyllanShoe(fromStorefrontJs({
    ...js,
    variants: [{ ...js.variants[0], option1: "EU 40 2/3", available: true }],
  }));
  assertEquals(item?.size, "EU 40 2/3");
});
