import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { criarCatalogo } from "../src/dominio/catalogo.js";
import { criarGrupos, filtrar, ordenar } from "../src/dominio/filtros.js";
import { mapaDeOcupacao, semLugar } from "../src/dominio/consorcio.js";
import { partes, binomio } from "../src/dominio/nomes.js";
import { html, linkSeguro } from "../src/componentes/marcacao.js";

const ler = nome => JSON.parse(readFileSync(new URL(`../dados/${nome}.json`, import.meta.url)));
const catalogo = criarCatalogo(ler("catalogo"), ler("dof"));
const grupos = criarGrupos(catalogo);
const buscar = (busca, filtros = {}) => filtrar(catalogo.plantas, grupos, { busca, filtros, soSelecao: false, selecao: new Set() });

test("células com vários valores respeitam os parênteses", () => {
  assert.deepEqual(partes("Alto, Médio (1, 2); Baixo."), ["Alto", "Médio (1, 2)", "Baixo"]);
  assert.equal(binomio("Persea americana Mill."), "persea americana");
});

test("toda planta tem nome, endereço único e listas prontas", () => {
  assert.ok(catalogo.plantas.length > 500);
  assert.equal(catalogo.porEndereco.size, catalogo.plantas.length);
  catalogo.plantas.forEach(p => assert.ok(p.titulo && p.endereco && Array.isArray(p.estratoL) && Array.isArray(p.dof)));
});

test("o catálogo abre mesmo antes da lista DOF chegar", () => {
  assert.equal(criarCatalogo(ler("catalogo")).plantas.length, catalogo.plantas.length);
});

test("busca ignora acentos e acha nomes populares de outras fontes", () => {
  assert.ok(buscar("feijao macacar").some(p => /caupi/i.test(p.nome)));
});

test("dentro do grupo soma, entre grupos restringe, funções exigem todas", () => {
  const alto = buscar("", { estrato: new Set(["Alto"]) });
  const altoOuBaixo = buscar("", { estrato: new Set(["Alto", "Baixo"]) });
  const altoNativo = buscar("", { estrato: new Set(["Alto"]), origem: new Set(["Nativa"]) });
  assert.ok(altoOuBaixo.length > alto.length && altoNativo.length < alto.length);
  const duas = buscar("", { func: new Set(["Fixa nitrogênio", "Biomassa"]) });
  assert.ok(duas.length > 0 && duas.every(p => p.fixN && p.biomassa));
});

test("ordenar por estrato começa pelo emergente", () => {
  assert.ok(ordenar(catalogo.plantas, "estrato")[0].estratoL.includes("Emergente"));
});

test("o mapa do consórcio tem 5 estratos e 7 etapas e separa quem não tem lugar", () => {
  const mapa = mapaDeOcupacao(catalogo.plantas);
  assert.deepEqual([mapa.length, mapa[0].length], [5, 7]);
  semLugar(catalogo.plantas).forEach(p => assert.ok(!p.estratoL.length || !p.sucSafL.length));
});

test("dados da planilha nunca viram HTML nem link perigoso", () => {
  assert.equal(String(html`<p>${"<img onerror=x>"}</p>`), "<p>&lt;img onerror=x&gt;</p>");
  assert.equal(linkSeguro("javascript:alert(1)"), "");
});
