import { renderToString } from "react-dom/server";
import { StaticRouter } from "react-router-dom";
import { readFileSync, writeFileSync } from "node:fs";
import { pages, missing, email, instagram } from "./content";
import App from "./App";
// Use the stable Pages project hostname in place of a per-commit deployment alias.
const { CF_PAGES_BRANCH, CF_PAGES_URL, SITE_URL } = process.env;
const pagesHost = CF_PAGES_URL
  ? new URL(CF_PAGES_URL).hostname.match(
      /(?:^|[.])([a-z0-9-]+[.]pages[.]dev)$/i,
    )?.[1]
  : undefined;
// Keep previously shared links working with one canonical website.
const primary =
  pagesHost === "omkarkamblefilms.pages.dev"
    ? "omkarfilms.pages.dev"
    : pagesHost;
const base =
  CF_PAGES_BRANCH && CF_PAGES_BRANCH !== "main"
    ? ""
    : SITE_URL?.replace(/\/$/, "") || (primary ? "https://" + primary : "");
if (base && (!base.startsWith("https://") || new URL(base).origin !== base))
  throw Error("Use an HTTPS origin for SITE_URL");
const html = readFileSync("dist/index.html", "utf8");
for (const page of [...pages, missing]) {
  const [path, , title, description] = page;
  const output = renderToString(
    <StaticRouter location={path}>
      <App />
    </StaticRouter>,
  );
  const url = base && page !== missing ? base + path : "";
  const seo =
    "<title>" +
    title +
    ' | Omkar Films</title><meta name="description" content="' +
    description +
    '"><meta property="og:type" content="website"><meta property="og:title" content="' +
    title +
    ' | Omkar Films"><meta property="og:description" content="' +
    description +
    '">' +
    (url
      ? '<link rel="canonical" href="' +
        url +
        '"><meta property="og:url" content="' +
        url +
        '"><meta property="og:image" content="' +
        base +
        '/media/share.jpg">'
      : '<meta name="robots" content="noindex,nofollow">') +
    '<script type="application/ld+json">' +
    JSON.stringify({
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Omkar Films",
      foundingDate: "2019",
      email,
      telephone: "+917038235967",
      sameAs: [instagram],
      url: base || undefined,
    }) +
    "</script>";
  writeFileSync(
    "dist" + (path === "/" ? "/index" : path) + ".html",
    html.replace("<!--seo-->", seo).replace("<!--app-->", () => output),
  );
}
writeFileSync(
  "dist/robots.txt",
  "User-agent: *\n" +
    (base ? "Allow: /\nSitemap: " + base + "/sitemap.xml" : "Disallow: /"),
);
if (base)
  writeFileSync(
    "dist/sitemap.xml",
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
      pages.map(([p]) => "<url><loc>" + base + p + "</loc></url>").join("") +
      "</urlset>",
  );
