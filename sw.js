// O escopo da publicação é a pasta do jogo (inclusive no GitHub Pages).
// Sem recarregar a partida em andamento. Uma nova abertura usa o novo índice.
const prefixo = "mare-aco-duas-eras-",
  atual = prefixo + "dbe8f0ec58d4";
const locais = ["./","index.html","icone.png","manifest.webmanifest","classica.html","classica-extra.html","orbita.html","orbita-extra.html","queda.html","cerco.html","guerra.html"].map((f) => new URL(f, self.registration.scope).href);
self.addEventListener("install", (e) =>
  e.waitUntil(
    (async () => {
      const c = await caches.open(atual);
      for (const url of locais) {
        const r = await fetch(url, { cache: "reload", redirect: "error" });
        if (!r.ok || r.type !== "basic") throw Error("Arquivo indisponível");
        if (!/no-store|private/i.test(r.headers.get("cache-control") || "")) await c.put(url, r);
      }
      await self.skipWaiting();
    })(),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    (async () => {
      for (const k of await caches.keys()) if (k.startsWith(prefixo) && k !== atual) await caches.delete(k);
      await self.clients.claim();
    })(),
  ),
);
self.addEventListener("fetch", (e) => {
  // O modo, o perfil e o número da fase viajam depois de # no endereço.
  // Só o arquivo antes de # faz parte da chave de leitura do cache.
  const destino = new URL(e.request.url);
  destino.hash = "";
  if (["?v=5","?v=51","?v=60"].includes(destino.search) && destino.pathname === new URL(self.registration.scope).pathname)
    destino.search = "";
  const url = destino.href;
  if (e.request.method !== "GET" || !locais.includes(url)) return;
  e.respondWith(
    (async () => {
      const c = await caches.open(atual);
      return (await c.match(url)) || fetch(e.request);
    })(),
  );
});

self.addEventListener("message", (e) => {
  if(e.data!=="mare60-verificar"||!e.source)return;
  e.waitUntil((async()=>{
    let pronto=false;
    try{
      const c=await caches.open(atual);
      const salvos=new Set((await c.keys()).map(r=>r.url));
      pronto=locais.every(url=>salvos.has(url));
    }catch{}
    e.source.postMessage({tipo:"mare60-disponivel",pronto});
  })());
});
