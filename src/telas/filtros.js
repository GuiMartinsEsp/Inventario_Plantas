// Gaveta de filtros, com contagem ao vivo.
import { html } from "../componentes/marcacao.js";
import { marcavel, plural } from "../componentes/pecas.js";
import { contar, filtrar, ordenarValores } from "../dominio/filtros.js";
import { estado } from "../estado.js";

const MUITOS = 14;
const abertos = new Set(["estrato", "sucSaf", "func", "tipo", "usos"]);
const inteiros = new Set();

const grupoDeOpcoes = grupo => {
  const total = contar(estado.catalogo.plantas, grupo);
  if (!total.size) return "";
  const agora = contar(filtrar(estado.catalogo.plantas, estado.grupos, estado, grupo.id), grupo);
  const marcados = estado.filtros[grupo.id] || new Set();
  const valores = ordenarValores(total, grupo.ordem);
  const cortar = valores.length > MUITOS && !inteiros.has(grupo.id);
  const visiveis = cortar ? valores.filter((v, i) => i < MUITOS || marcados.has(v)) : valores;
  return html`<details data-grupo="${grupo.id}" ${abertos.has(grupo.id) || marcados.size ? "open" : ""}><summary>${grupo.titulo}${marcados.size ? html`<b>${marcados.size}</b>` : ""}</summary>
    ${grupo.todos ? html`<p class="dica">Mostra as plantas que têm todas as funções marcadas.</p>` : ""}
    <div class="opcoes">${visiveis.map(v => marcavel(grupo.id, v, marcados.has(v), agora.get(v) || 0))}
    ${cortar ? html`<button type="button" class="ver-todas" data-acao="ver-todas" data-grupo="${grupo.id}">Ver ${valores.length - visiveis.length} a mais</button>` : ""}</div></details>`;
};

export const desenharFiltros = () => {
  const temas = [...new Set(estado.grupos.map(g => g.tema))];
  const corpo = document.querySelector("#filtros-corpo");
  corpo.innerHTML = html`${temas.map(t => html`<section><h3>${t}</h3>${estado.grupos.filter(g => g.tema === t).map(grupoDeOpcoes)}</section>`)}`;
  document.querySelector("#ver-resultado").textContent = `Ver ${plural(estado.lista.length, "planta", "plantas")}`;
};

export const verTodas = grupo => {
  inteiros.add(grupo);
  desenharFiltros();
};

export const prepararFiltros = () => document.querySelector("#filtros-corpo").addEventListener("toggle", e => {
  const { grupo } = e.target.dataset;
  if (e.target.open) abertos.add(grupo); else abertos.delete(grupo);
}, true);
