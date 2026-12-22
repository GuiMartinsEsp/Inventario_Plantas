// Junta o app inteiro num só .html, para abrir ou mandar sem servidor.
// Uso: npm install && node ferramentas/arquivo-unico.mjs saida.html
import { readFileSync, writeFileSync } from "node:fs";
import { build } from "esbuild";

const raiz = new URL("../", import.meta.url).pathname;
const saida = process.argv[2] || "plantas.html";
const juntar = async opcoes => (await build({ bundle: true, minify: true, write: false, absWorkingDir: raiz, logLevel: "error", ...opcoes })).outputFiles[0].text;

const index = readFileSync(`${raiz}index.html`, "utf8");
const folhas = [...index.matchAll(/<link rel="stylesheet" href="([^"]+)">/g)].map(m => `@import "./${m[1]}";`).join("\n");
const css = await juntar({ stdin: { contents: folhas, resolveDir: raiz, loader: "css" }, loader: { ".woff2": "dataurl" } });
const js = await juntar({ entryPoints: ["src/app.js"], format: "iife", charset: "utf8" });
const dados = ["catalogo", "dof"].map(n => `${JSON.stringify(n)}:${readFileSync(`${raiz}dados/${n}.json`, "utf8")}`).join(",");
const seguro = codigo => codigo.replace(/<\/(script|style)/gi, "<\\/$1");

const html = index
  .replace(/<link rel="(manifest|icon|apple-touch-icon|preload|stylesheet)"[^>]*>\n/g, "")
  .replace(/<script type="module"[^>]*><\/script>\n/, () => `<style>${css}</style>\n`)
  .replace("</body>", () => `<script>window.DADOS_EMBUTIDOS={${seguro(dados)}}</script>\n<script>${seguro(js)}</script>\n</body>`);
writeFileSync(saida, html);
console.log(`${saida}: ${Math.round(Buffer.byteLength(html) / 1024)} KB`);
