/* Plataforma de Estudos — service worker. Guarda a pagina e as imagens no aparelho. */
const VERSAO = 'questoes-5e2bf4afb86c';
const ARQUIVOS = ["./", "./index.html", "./dados-5e2bf4afb86c.bin", "./manifest.json", "./favicon.png", "./icone-192.png", "./icone-512.png", "./icone-maskable-512.png"];

self.addEventListener('install', e => {
  /* addAll falha inteiro se UM arquivo falhar. Com 100+ imagens isso e
     frequente, entao cada uma vai por conta propria. */
  e.waitUntil(caches.open(VERSAO).then(c =>
    Promise.all(ARQUIVOS.map(a => c.add(a).catch(() => null)))
  ).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== VERSAO).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const ehPagina = req.mode === 'navigate' || req.destination === 'document';
  if (ehPagina) {
    e.respondWith(fetch(req)
      .then(r => { const c = r.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return r; })
      .catch(() => caches.match(req).then(r => r || caches.match('./index.html'))));
  } else {
    e.respondWith(caches.match(req).then(r => r || fetch(req).then(resp => {
      const c = resp.clone(); caches.open(VERSAO).then(x => x.put(req, c)); return resp;
    }).catch(() => r)));
  }
});
