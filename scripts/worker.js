// The build supplies version, routes and assets. Keep the previous worker
// active until the new version has a complete set of matching static files.
const prefix = "okf-shell-";
const name = prefix + version;
const files = new Set(assets);
self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(name).then((cache) => cache.addAll(assets)));
});
self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(
        keys
          .filter((k) => k.startsWith(prefix) && k !== name)
          .map((k) => caches.delete(k)),
      );
      await self.clients.claim();
    })(),
  );
});

async function page(request, path) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(request, { signal: controller.signal });
    // Keep redirects, access controls and legitimate 404 responses intact.
    if (response.status < 500) return response;
  } catch {
    // Offline, connection reset or no response headers within the deadline.
  } finally {
    clearTimeout(timer);
  }
  return new Response(routes[path], {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex",
      "X-OKF-Fallback": "saved",
    },
  });
}

async function hero(request) {
  const saved = await caches.match("/media/w20-800.webp", { cacheName: name });
  if (!saved) return fetch(request);
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 4500);
  try {
    const response = await fetch(request, { signal: controller.signal });
    return response.status >= 500 ? saved : response;
  } catch {
    return saved;
  } finally {
    clearTimeout(timer);
  }
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (
    request.method !== "GET" ||
    url.origin !== self.location.origin ||
    request.headers.has("Range")
  )
    return;
  if (request.mode === "navigate") {
    const path = url.pathname.replace(/\.html$/, "").replace(/\/$/, "") || "/";
    const route = path === "/index" ? "/" : path;
    if (Object.hasOwn(routes, route)) event.respondWith(page(request, route));
  } else if (files.has(url.pathname) && !url.search) {
    event.respondWith(
      caches
        .match(url.pathname, { cacheName: name })
        .then((hit) => hit || fetch(request)),
    );
  } else if (/^\/media\/w20-\d+\.webp$/.test(url.pathname) && !url.search) {
    event.respondWith(hero(request));
  }
});
