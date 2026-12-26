import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { criarCatalogo } from "../src/dominio/catalogo.js";
import { criarGrupos, filtrar, ordenar } from "../src/dominio/filtros.js";
import { mapaDeOcupacao, semLugar } from "../src/dominio/consorcio.js";
import { arquivoDaCultura, janelas, linhasDoMunicipio } from "../src/dominio/zarc.js";
import { ESTADOS, faixasDeMeses, mesesDoTexto } from "../src/dominio/fenologia.js";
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

test("notas acham a planta pelo nome científico ou, na falta dele, pelo nome popular", () => {
  const comNota = ref => catalogo.plantas.filter(p => p.notas?.some(n => n.ref === ref));
  assert.deepEqual(comNota(42).map(p => p.cient), ["Araucaria angustifolia"]);
  assert.ok(comNota(41).some(p => p.titulo === "Buriti" && !p.cient));
  assert.ok(comNota(41).length > 30);
  const achadas = new Set(catalogo.plantas.flatMap(p => p.notas || []));
  assert.ok(ler("catalogo").notas.every(n => [...achadas].some(a => a.ref === n.ref && a.cient === n.cient && a.nome === n.nome)));
});

test("meses de flor e fruto: vira o ano, lê a planilha e põe Minas na frente", () => {
  assert.equal(faixasDeMeses("110000000001"), "dez a fev");
  assert.equal(faixasDeMeses("000100000100"), "abr e out");
  assert.equal(faixasDeMeses("1".repeat(12)), "ano todo");
  assert.equal(mesesDoTexto("Entre dezembro e abril"), "111100000001");
  assert.equal(mesesDoTexto("JAN - ABR"), "111100000000");
  assert.equal(mesesDoTexto("Toda a primavera"), "0".repeat(12));
  const comBarra = catalogo.plantas.find(p => p.cient === "Copaifera langsdorffii");
  assert.deepEqual(comBarra.floracaoL, ["Jan", "Fev", "Mar", "Nov", "Dez"]);
  assert.deepEqual(comBarra.mesesL, ["Jul", "Ago", "Set"]);
  const jenipapo = catalogo.plantas.find(p => p.titulo === "Jenipapo");
  assert.deepEqual(jenipapo.mesesL, ["Out", "Nov", "Dez"]); // o calendário da Amazônia não entra
  assert.ok(!catalogo.plantas.some(p => p.feno && /amazonicum/.test(p.cient)));
});

test("meses de flor e fruto só vêm do Cerrado e da Mata Atlântica", () => {
  ler("catalogo").feno.plantas.forEach(r => Object.keys({ ...r.flor, ...r.fruto }).forEach(lugar => assert.ok(ESTADOS[lugar], `${lugar} ${r.cient}`)));
  assert.equal(catalogo.plantas.find(p => p.titulo === "Cupuaçú").mesesL?.length || 0, 0); // só tinha o calendário da Amazônia
});

test("toda fonte de flor e fruto é usada e está cadastrada", () => {
  const comFeno = new Set(catalogo.plantas.flatMap(p => p.feno?.refs || []));
  ler("catalogo").feno.plantas.forEach(r => assert.ok(comFeno.has(r.ref), String(r.ref)));
  catalogo.plantas.filter(p => p.feno).forEach(p => assert.ok(p.feno.refs.every(id => catalogo.refs[id]?.nome), p.titulo));
});

test("espécies do Cerrado entram uma vez só e não repetem as da planilha", () => {
  const novas = catalogo.plantas.filter(p => p.soCientifico);
  assert.equal(novas.length, ler("catalogo").cerrado.length);
  novas.forEach(p => assert.ok(p.familia && p.tipoL.length && p.bib.length && !p.zarcL.length, p.titulo));
  const dados = ler("catalogo");
  dados.cerrado.push({ ...dados.cerrado[0], cient: "Hancornia speciosa" });
  assert.equal(criarCatalogo(dados).plantas.length, catalogo.plantas.length);
});

test("frutas do Cerrado trazem estrato e sucessão com fonte cadastrada", () => {
  const comEstrato = catalogo.plantas.filter(p => p.soCientifico && p.estratoL.length);
  assert.equal(comEstrato.length, 14);
  assert.equal(semLugar(comEstrato).length, 6);
  comEstrato.forEach(p => {
    assert.ok(p.notas.some(n => n.titulo.startsWith("Estrato e sucessão")), p.titulo);
    assert.ok(p.fonteL.every(id => catalogo.refs[id]?.nome), p.titulo);
  });
  assert.ok(catalogo.refs[51].link.startsWith("https://"));
  assert.ok(!catalogo.materiais.has(51));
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

test("janelas do ZARC juntam a virada do ano e solos iguais", () => {
  const viraAno = `22${".".repeat(31)}333`;
  assert.deepEqual(janelas(viraAno), ["1 dez a 20 jan"]);
  assert.deepEqual(janelas("4".repeat(36)), ["ano todo"]);
  assert.deepEqual(janelas(".".repeat(36)), []);
  const [sequeiro] = linhasDoMunicipio({ p: [viraAno], m: { 0: { S2: 0, S1: 0 } } }, 0);
  assert.deepEqual(sequeiro.linhas[0].solos, ["Arenoso", "Textura média"]);
});

test("toda cultura citada tem arquivo do ZARC válido", () => {
  const culturas = new Set(catalogo.plantas.flatMap(p => p.zarcL));
  assert.ok(culturas.size > 30);
  culturas.forEach(c => {
    const { p, m } = ler(`zarc/${arquivoDaCultura(c)}`);
    assert.ok(p.every(x => /^[.234]{36}$/.test(x)) && Object.values(m).every(l => Object.values(l).every(i => p[i])), c);
  });
});

test("dados da planilha nunca viram HTML nem link perigoso", () => {
  assert.equal(String(html`<p>${"<img onerror=x>"}</p>`), "<p>&lt;img onerror=x&gt;</p>");
  assert.equal(linkSeguro("javascript:alert(1)"), "");
});
