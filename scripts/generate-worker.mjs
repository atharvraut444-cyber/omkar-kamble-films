import { createHash } from "node:crypto";
import { readFileSync, readdirSync, writeFileSync } from "node:fs";

// Bundle only public static pages. No visitor URL parameters or form values
// enter the cache. A matching shell is available without extra page requests.
const backup = process.env.CF_PAGES_URL?.includes("omkarkamblefilms.pages.dev")
  ? "https://omkarfilms.pages.dev"
  : "https://omkarkamblefilms.pages.dev";
const routes = {};
for (const file of readdirSync("dist")) {
  if (!file.endsWith(".html") || file === "404.html") continue;
  const path = file === "index.html" ? "/" : "/" + file.slice(0, -5);
  const html = readFileSync("dist/" + file, "utf8");
  const notice =
    '<aside role="status" class="saved-page">Showing a saved copy. Some media and prices may be out of date. <a href="' +
    backup +
    "" +
    path +
    '">Try the backup site</a></aside>';
  routes[path] = html.replace('<div id="root">', notice + '<div id="root">');
}
const assets = readdirSync("dist/assets")
  .filter((name) => !name.startsWith("hls-"))
  .filter((name) => /\.(css|js)$|[-]latin-(400|wght)-.*\.woff2$/.test(name))
  .map((name) => "/assets/" + name);
assets.push("/media/w20-800.webp", "/icon.svg");
const source = readFileSync("scripts/worker.js", "utf8");
const config = JSON.stringify({ routes, assets });
const version = createHash("sha256")
  .update(config)
  .update(source)
  .update(readFileSync("dist/media/w20-800.webp"))
  .digest("hex")
  .slice(0, 16);
writeFileSync(
  "dist/sw.js",
  'const version="' +
    version +
    '";\nconst {routes,assets}=' +
    config +
    ";\n" +
    source,
);
