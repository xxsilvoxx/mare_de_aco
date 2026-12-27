// Apenas arquivos estáticos desta distribuição. Nunca guarda páginas de login,
// requisições externas, cookies, perfis, URLs com parâmetros ou APIs.
const prefixo = "mare-aco-duas-eras-",
  atual = prefixo + "c56dcc38529b";
const locais = ["./","index.html","icone.png","manifest.webmanifest","classica.html","classica-extra.html","orbita.html","orbita-extra.html"].map((s) => new URL(s, self.registration.scope).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(atual);
      for (const url of locais) {
        const resp = await fetch(url, { cache: "reload", redirect: "error" });
        if (!resp.ok || resp.type !== "basic") throw Error("Arquivo indisponível");
        if (!/no-store|private/i.test(resp.headers.get("cache-control") || "")) await cache.put(url, resp);
      }
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const key of await caches.keys())
        if (key.startsWith(prefixo) && key !== atual) await caches.delete(key);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const url = e.request.url;
  if (!locais.includes(url)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(atual);
      return (await c.match(url)) || fetch(e.request);
    })(),
  );
});
