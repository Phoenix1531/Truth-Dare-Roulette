/* Truth or Dare Roulette service worker — lets the game open and play with no connection.
 *
 * Install: cache the app pages, every /_next/static asset they reference (JS, CSS,
 *          fonts found inside the CSS), icons, and the question library.
 * Fetch:   /_next/static/* → cache first (file names are content-hashed, never stale)
 *          pages + /api/questions → network first, fall back to cache when offline
 *          other same-origin GETs → cache, refreshed in the background
 *
 * The app registers /sw.js?v=<build id>. A new deploy means a new script URL, so the
 * browser installs this worker again: fresh precache, and activate drops old caches.
 */
const VERSION = `tdr-${new URL(self.location.href).searchParams.get("v") || "dev"}`;
const PAGES = ["/", "/play", "/contribute"];
const EXTRAS = ["/manifest.webmanifest", "/icon.svg", "/icon-192.png", "/icon-512.png", "/apple-touch-icon.png", "/api/questions"];
const STATIC_RE = /\/_next\/static\/[^"'\s)\\]+/g;

async function precache() {
  const cache = await caches.open(VERSION);
  const assets = new Set();

  for (const page of PAGES) {
    try {
      const res = await fetch(page, { cache: "no-store" });
      if (!res.ok) continue;
      const html = await res.clone().text();
      await cache.put(page, res);
      (html.match(STATIC_RE) || []).forEach((u) => assets.add(u));
    } catch {
      // offline during install: whatever succeeded is kept
    }
  }

  // Fonts live in url(...) inside the CSS files, so read those too.
  for (const url of [...assets].filter((u) => u.endsWith(".css"))) {
    try {
      const css = await (await fetch(url)).text();
      (css.match(STATIC_RE) || []).forEach((u) => assets.add(u));
    } catch {}
  }

  await Promise.all(
    [...assets, ...EXTRAS].map((url) =>
      fetch(url)
        .then((res) => (res.ok ? cache.put(url, res) : undefined))
        .catch(() => undefined),
    ),
  );

  // Drop build files from earlier deploys so the cache doesn't grow forever. Only when
  // the fresh pages were actually read; an install while offline must not wipe the game.
  if (assets.size > 0) {
    for (const req of await cache.keys()) {
      const path = new URL(req.url).pathname;
      if (path.startsWith("/_next/static/") && !assets.has(path)) await cache.delete(req);
    }
  }
}

self.addEventListener("install", (event) => {
  event.waitUntil(precache().then(() => self.skipWaiting()));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("tdr-") && k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function networkFirst(request, fallbackUrl) {
  const cache = await caches.open(VERSION);
  try {
    const res = await fetch(request);
    if (res.ok) cache.put(request, res.clone());
    return res;
  } catch {
    const cached = (await cache.match(request, { ignoreSearch: true })) || (fallbackUrl && (await cache.match(fallbackUrl)));
    if (cached) return cached;
    throw new Error("offline and not cached");
  }
}

async function cacheFirst(request) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(request);
  if (cached) return cached;
  const res = await fetch(request);
  if (res.ok) cache.put(request, res.clone());
  return res;
}

async function staleWhileRevalidate(request) {
  const cache = await caches.open(VERSION);
  const cached = await cache.match(request);
  const fresh = fetch(request)
    .then((res) => {
      if (res.ok) cache.put(request, res.clone());
      return res;
    })
    .catch(() => cached);
  return cached || fresh;
}

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return; // question submissions always go to the network
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  // Admin is online-only: never cached, never answered from the offline copy.
  if (url.pathname.startsWith("/admin") || url.pathname.startsWith("/api/admin") || url.pathname.startsWith("/api/metrics")) return;
  // Next.js client-side navigation data: let it fail offline so Next falls back to a
  // full page load, which the navigate branch below answers from the cache.
  if (url.searchParams.has("_rsc") || request.headers.get("RSC")) return;

  if (request.mode === "navigate") {
    // Unknown page while offline → open the home screen rather than an error.
    event.respondWith(networkFirst(request, "/"));
  } else if (url.pathname.startsWith("/_next/static/")) {
    event.respondWith(cacheFirst(request));
  } else if (url.pathname === "/api/questions") {
    event.respondWith(networkFirst(request));
  } else {
    event.respondWith(staleWhileRevalidate(request));
  }
});
