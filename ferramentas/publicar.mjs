// Atualiza sw.js com a lista de arquivos do app e uma versão nova. Rode depois de qualquer mudança.
// Uso: node ferramentas/publicar.mjs
import { createHash } from "node:crypto";
import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const raiz = new URL("../", import.meta.url);
const PASTAS = ["dados", "estilos", "fontes", "icones", "src"];

const listar = pasta => readdirSync(new URL(`${pasta}/`, raiz), { recursive: true, withFileTypes: true })
  .filter(f => f.isFile() && !f.name.endsWith(".txt"))
  .map(f => `${f.parentPath}/${f.name}`.replace(/\\/g, "/").replace(/\/+/g, "/").replace(raiz.pathname, ""));

const arquivos = ["index.html", "manifest.webmanifest", ...PASTAS.flatMap(listar)].sort();
const hash = createHash("sha1");
arquivos.forEach(a => hash.update(a).update(readFileSync(new URL(a, raiz))));
const versao = hash.digest("hex").slice(0, 10);

const sw = new URL("sw.js", raiz);
const guardados = arquivos.filter(a => !a.startsWith("dados/zarc/")); // o ZARC é guardado conforme o uso
const novo = readFileSync(sw, "utf8")
  .replace(/const VERSAO = .*;/, `const VERSAO = "${versao}";`)
  .replace(/const ARQUIVOS = \[[^\]]*\];/, `const ARQUIVOS = ${JSON.stringify(["./", ...guardados], null, 2)};`);
writeFileSync(sw, novo);
console.log(`sw.js: versão ${versao}, ${guardados.length} arquivos guardados`);
