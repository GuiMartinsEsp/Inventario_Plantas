// Tela Consultar: biblioteca, DOF, referências, números da lista e planilha.
import { html, linkSeguro } from "../componentes/marcacao.js";
import { enderecoDaFicha, plural, numero } from "../componentes/pecas.js";
import { normalizar } from "../dominio/nomes.js";
import { contar, ordenarValores } from "../dominio/filtros.js";
import { tituloCurto } from "../dominio/fontes.js";
import { estado } from "../estado.js";
import { lerPlanilhaSalva } from "../infra/armazenamento.js";
import { itemDeReferencia } from "./ficha.js";

const MAXIMO_DOF = 200;

const biblioteca = () => {
  const porTipo = [...estado.catalogo.materiais.values()].sort((a, b) => String(a.tipo).localeCompare(String(b.tipo), "pt") || a.titulo.localeCompare(b.titulo, "pt"));
  return html`<h1>Biblioteca</h1><p>${porTipo.length} livros, circulares e tabelas. Os PDFs abrem quando a pasta <b>biblioteca</b> está ao lado do app no computador.</p>
    <ul class="estante">${porTipo.map(m => {
      const arquivo = linkSeguro(m.arquivo);
      return html`<li><strong>${arquivo ? html`<a href="${arquivo}" target="_blank" rel="noopener">${m.titulo}</a>` : m.titulo}</strong>
        <span>${[m.tipo, m.autores, m.ano, m.paginas && `${m.paginas} páginas`].filter(Boolean).join(", ")}</span>
        <button type="button" class="botao" data-acao="filtrar-por" data-grupo="bib" data-valor="${tituloCurto(m)}">${plural(m.plantas, "planta", "plantas")}</button></li>`;
    })}</ul>`;
};

const resultadoDof = () => {
  const { dof } = estado.catalogo;
  const termos = normalizar(estado.buscaDof).split(/\s+/).filter(Boolean);
  const achadas = dof.filter(d => { d.busca ??= normalizar(`${d.nome} ${d.nomes.join(" ")}`); return termos.every(t => d.busca.includes(t)); });
  return html`<p class="dica">${plural(achadas.length, "espécie", "espécies")}${achadas.length > MAXIMO_DOF ? `, mostrando as ${MAXIMO_DOF} primeiras` : ""}</p>
    <ul class="especies">${achadas.slice(0, MAXIMO_DOF).map(d => html`<li><em>${d.nome}</em><small>código ${d.cod}</small><span>${d.nomes.join(", ")}</span>
      ${d.plantas.length ? html`<span class="na-lista">Na sua lista: ${d.plantas.map((p, i) => html`${i ? ", " : ""}<a href="${enderecoDaFicha(p)}">${p.titulo}</a>`)}</span>` : ""}</li>`)}</ul>`;
};
const dof = () => {
  if (!estado.catalogo.dof.length) return html`<h1>Lista DOF</h1><p>Carregando as espécies…</p>`;
  const naLista = estado.catalogo.dof.filter(d => d.plantas.length).length;
  return html`<h1>Lista DOF do IBAMA</h1><p>${numero(estado.catalogo.dof.length)} espécies do Documento de Origem Florestal, versão de 08/05/2024. ${naLista} estão na sua lista.</p>
    <label class="campo" for="busca-dof">Nome científico ou popular<input id="busca-dof" type="search" autocomplete="off" value="${estado.buscaDof}" placeholder="ipê, Handroanthus, angelim"></label><div id="resultado-dof">${resultadoDof()}</div>`;
};
export const redesenharDof = () => { document.querySelector("#resultado-dof").innerHTML = resultadoDof(); };

const referencias = () => {
  const usos = contar(estado.catalogo.plantas, { valores: p => p.fonteL.map(String) });
  const ids = Object.keys(estado.catalogo.refs).sort((a, b) => (Number(a) || 1e9) - (Number(b) || 1e9));
  return html`<h1>Referências</h1><p>Os números nas fichas apontam para esta lista.</p><ul class="referencias">${ids.map(id => html`<li>${itemDeReferencia(id)}
    ${usos.get(id) ? html`<button type="button" class="ver-todas" data-acao="filtrar-fonte" data-fonte="${id}">${plural(usos.get(id), "planta", "plantas")}</button>` : ""}</li>`)}</ul>`;
};

const NUMEROS = ["estrato", "sucSaf", "tipo", "usos", "func", "floracao", "meses", "biomas", "familia", "origemDet", "ameaca", "vidaTab", "base", "dof", "uf", "bib", "prop"];
const barras = grupo => {
  const contagem = contar(estado.lista, grupo);
  const valores = ordenarValores(contagem, grupo.ordem).slice(0, 12);
  const maior = Math.max(1, ...valores.map(v => contagem.get(v)));
  return valores.length ? html`<section><h2>${grupo.titulo}</h2>${valores.map(v => html`<button type="button" class="barra" data-acao="filtrar-por" data-grupo="${grupo.id}" data-valor="${v}"><span>${v}</span><i><b style="width:${(contagem.get(v) / maior) * 100}%"></b></i><small>${contagem.get(v)}</small></button>`)}</section>` : "";
};
const numeros = () => {
  const { lista } = estado;
  const total = f => numero(lista.filter(f).length);
  const destaques = [[numero(lista.length), "plantas na lista atual"], [total(p => p.origemGrupo === "Nativa"), "nativas do Brasil"], [numero(new Set(lista.map(p => p.familia).filter(Boolean)).size), "famílias"],
    [total(p => p.fixN), "fixam nitrogênio"], [total(p => p.snif?.ameaca), "ameaçadas de extinção"], [total(p => p.estratoL.length && p.sucSafL.length), "com estrato e sucessão"]];
  return html`<h1>Números da lista</h1><p>Seguem os filtros da tela Plantas. Toque numa barra para ver as plantas.</p>
    <dl class="destaques">${destaques.map(([n, t]) => html`<div><dt>${t}</dt><dd>${n}</dd></div>`)}</dl><div class="graficos">${NUMEROS.map(id => barras(estado.grupos.find(g => g.id === id)))}</div>`;
};

const planilha = () => html`<h1>Planilha e cópias</h1><p>Dados atuais: ${estado.catalogo.gerado}.</p>
  <section><h2>Atualizar pela planilha</h2><p>Escolha o seu .xlsx. Os dados ficam salvos só neste aparelho, e colunas novas aparecem na ficha em "Outros dados".</p>
    <p class="acoes"><button type="button" class="botao principal" data-acao="importar">Escolher planilha</button>${lerPlanilhaSalva() ? html`<button type="button" class="botao" data-acao="restaurar">Voltar aos dados do app</button>` : ""}</p></section>
  <section><h2>Baixar a lista</h2><p>Leva as ${plural(estado.lista.length, "planta", "plantas")} da busca atual para o Excel.</p><p class="acoes"><button type="button" class="botao" data-acao="csv">Baixar CSV</button></p></section>
  <section><h2>Levar o consórcio para outro aparelho</h2><p>As plantas do seu consórcio ficam guardadas neste navegador.</p>
    <p class="acoes"><button type="button" class="botao" data-acao="exportar-selecao">Baixar cópia</button><button type="button" class="botao" data-acao="importar-selecao">Abrir cópia</button></p></section>
  <section><h2>Como os filtros combinam</h2><p>Dentro de um grupo, a planta precisa ter uma das opções marcadas. Entre grupos, precisa atender a todos. Em Funções ecológicas, precisa ter todas as marcadas.</p></section>`;

export const PAGINAS = { biblioteca: ["Biblioteca", biblioteca], dof: ["DOF", dof], referencias: ["Referências", referencias], numeros: ["Números", numeros], planilha: ["Planilha", planilha] };

export const desenharConsultar = pagina => {
  const atual = PAGINAS[pagina] ? pagina : "biblioteca";
  document.querySelector("#consultar").innerHTML = html`<nav aria-label="Consultar">${Object.entries(PAGINAS).map(([id, [nome]]) => html`<a href="#/consultar/${id}" ${id === atual ? "aria-current=page" : ""}>${nome}</a>`)}</nav>
    <div class="pagina pagina-${atual}">${PAGINAS[atual][1]()}</div>`;
};
