import test from "node:test";
import assert from "node:assert/strict";
import { packages, services, whatsapp, pages } from "../src/content.ts";
test("catalogue", () => {
  assert.equal(new Set(pages.map((p) => p[0])).size, 7);
  assert.equal(services.flatMap((g) => g.slice(1)).length, 13);
  assert.deepEqual(
    packages.map((p) => p[1]),
    ["₹1,00,000", "₹1,40,000", "₹1,20,000", "₹24,999", "₹29,999", "₹34,999"],
  );
});
test("WhatsApp preserves special characters and omits blank values", () => {
  const u = new URL(whatsapp({ Name: "A & B + #1", Location: "पुणे", Date: "" }));
  assert.equal(u.origin + u.pathname, "https://wa.me/917038235967");
  assert.ok(
    u.searchParams.get("text").endsWith("Name: A & B + #1\nLocation: पुणे"),
  );
});
