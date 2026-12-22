// Funcionamento sem internet. VERSAO e ARQUIVOS são escritos por ferramentas/publicar.mjs.
const VERSAO = "a0deb3e576";
const ARQUIVOS = [
  "./",
  "dados/catalogo.json",
  "dados/dof.json",
  "estilos/base.css",
  "estilos/consorcio.css",
  "estilos/consultas.css",
  "estilos/ficha.css",
  "estilos/plantas.css",
  "fontes/alegreya-sans-latin-400-italic.woff2",
  "fontes/alegreya-sans-latin-400-normal.woff2",
  "fontes/alegreya-sans-latin-700-normal.woff2",
  "fontes/alegreya-sans-latin-800-normal.woff2",
  "icones/apple-touch-icon.png",
  "icones/icone-192.png",
  "icones/icone-512.png",
  "icones/icone-maskable-512.png",
  "index.html",
  "manifest.webmanifest",
  "src/acoes.js",
  "src/app.js",
  "src/componentes/aviso.js",
  "src/componentes/cenas.js",
  "src/componentes/marcacao.js",
  "src/componentes/pecas.js",
  "src/componentes/silhuetas.js",
  "src/dominio/catalogo.js",
  "src/dominio/chave.js",
  "src/dominio/consorcio.js",
  "src/dominio/filtros.js",
  "src/dominio/fontes.js",
  "src/dominio/nomes.js",
  "src/dominio/planta.js",
  "src/dominio/vocabulario.js",
  "src/estado.js",
  "src/infra/armazenamento.js",
  "src/infra/dados.js",
  "src/infra/exportacao.js",
  "src/infra/offline.js",
  "src/infra/planilha.js",
  "src/telas/consorcio.js",
  "src/telas/consultar.js",
  "src/telas/ficha.js",
  "src/telas/filtros.js",
  "src/telas/identificar.js",
  "src/telas/plantas.js"
];
const CACHE = `plantas-${VERSAO}`;

// Baixa a versão inteira antes de usar, para nunca misturar arquivos de versões diferentes.
self.addEventListener("install", e => {
  const pedidos = ARQUIVOS.map(a => new Request(a, { cache: "reload" }));
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(pedidos)).then(() => self.skipWaiting()));
});

// Apaga só as cópias antigas deste app: os outros apps em guimartinsesp.github.io dividem o mesmo espaço de cache.
self.addEventListener("activate", e => {
  const antigas = nomes => nomes.filter(n => n.startsWith("plantas-") && n !== CACHE);
  e.waitUntil(caches.keys().then(nomes => Promise.all(antigas(nomes).map(n => caches.delete(n)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  const { request } = e;
  if (request.method !== "GET" || new URL(request.url).origin !== location.origin) return;
  const guardado = request.mode === "navigate" ? "index.html" : request;
  e.respondWith(caches.open(CACHE).then(c => c.match(guardado)).then(r => r || fetch(request)));
});
