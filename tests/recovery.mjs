import { createServer } from "node:http";
import { readFileSync, existsSync } from "node:fs";
import { extname } from "node:path";
import { once } from "node:events";
import assert from "node:assert/strict";
import { chromium } from "playwright";
import { pages } from "../src/content.ts";

let failure = false;
const types = {
  ".html": "text/html",
  ".js": "application/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".woff2": "font/woff2",
  ".svg": "image/svg+xml",
};
const server = createServer((req, res) => {
  const path = new URL(req.url, "http://localhost").pathname;
  if (path === "/bad-link") return res.writeHead(404).end("Missing");
  if (failure && path !== "/sw.js") {
    if (failure === "hang") return;
    return res.writeHead(522).end("Simulated 522");
  }
  const file =
    "dist" +
    (path === "/" ? "/index.html" : extname(path) ? path : path + ".html");
  if (!existsSync(file)) return res.writeHead(404).end("Missing");
  res.writeHead(200, {
    "Content-Type": types[extname(file)] || "application/octet-stream",
    "Cache-Control": "no-store",
  });
  res.end(readFileSync(file));
});
server.listen(0, "127.0.0.1");
await once(server, "listening");
const base = "http://127.0.0.1:" + server.address().port;
const browser = await chromium.launch({
  channel: process.env.CHANNEL || "chrome",
});
try {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    reducedMotion: "reduce",
  });
  const p = await context.newPage();
  p.setDefaultTimeout(12000);
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  const navigate = (path) =>
    p.goto(base + path, { waitUntil: "domcontentloaded" });
  await navigate("/");
  await p.waitForFunction(() => navigator.serviceWorker.controller !== null);
  failure = true;
  for (const [path] of pages) {
    const res = await navigate(path);
    assert.equal(res.headers()["x-okf-fallback"], "saved");
    await p.waitForSelector('main[data-path="' + path + '"]');
    await p.waitForSelector(".saved-page");
    if (path === "/") {
      await p.locator(".slide img").evaluate((el) => el.decode());
      await p.locator(".controls button").last().click();
      assert.match(await p.locator(".controls small").innerText(), /02/);
    }
  }
  console.log("All public routes survived simulated 522 responses");
  assert.equal((await navigate("/bad-link")).status(), 404);
  failure = "hang";
  const start = Date.now();
  assert.equal(
    (await navigate("/contact?collection=Luxurious%20Wedding%20Package")).headers()[
      "x-okf-fallback"
    ],
    "saved",
  );
  console.log("Unresponsive server fallback in", Date.now() - start, "ms");
  await p.waitForFunction(
    () =>
      document.querySelector('[name="Package"]')?.value ===
      "Luxurious Wedding Package",
  );
  await context.setOffline(true);
  assert.equal((await navigate("/")).headers()["x-okf-fallback"], "saved");
  await p.locator(".slide img").evaluate((el) => el.decode());
  await context.setOffline(false);
  failure = false;
  const restored = await navigate("/");
  assert.equal(restored.status(), 200);
  assert.equal(restored.headers()["x-okf-fallback"], undefined);
  assert.equal(await p.locator(".saved-page").count(), 0);
  assert.deepEqual(errors, []);
  console.log("404, query, offline and recovery checks passed");
} finally {
  await browser.close();
  server.closeAllConnections();
  server.close();
}
