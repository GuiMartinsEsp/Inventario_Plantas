// Tela Plantas: escolha por estrato, lista e tabela.
import { html, cru } from "../componentes/marcacao.js";
import { miniatura } from "../componentes/cenas.js";
import { ALTURAS, plantar } from "../componentes/silhuetas.js";
import { icone, enderecoDaFicha, linhaDoTempo, resumoDaSucessao, botaoConsorcio, plural, numero } from "../componentes/pecas.js";
import { ESTRATOS } from "../dominio/vocabulario.js";
import { vazio } from "../dominio/nomes.js";
import { contar, filtrar, ORDENS } from "../dominio/filtros.js";
import { estado, estaNaSelecao, quantosFiltros } from "../estado.js";
import { texto } from "../infra/exportacao.js";

const POR_VEZ = 60;
const FIGURA_DO_ESTRATO = { Emergente: "emergente", Alto: "alto", "Médio": "medio", Baixo: "arbusto", Rasteiro: "rasteira" };
let mostradas = POR_VEZ;

const botaoDeEstrato = contagem => estrato => {
  const marcado = estado.filtros.estrato?.has(estrato);
  const altura = estrato === "Rasteiro" ? 46 : ALTURAS[estrato] * 96;
  return html`<button type="button" class="${marcado ? "marcado" : ""}" data-acao="filtrar" data-grupo="estrato" data-valor="${estrato}" aria-pressed="${String(Boolean(marcado))}">
    <svg viewBox="0 0 80 100" aria-hidden="true">${cru(plantar(FIGURA_DO_ESTRATO[estrato], 40, 100, Math.min(altura, 80 / 0.86)))}</svg>
    <span>${estrato}</span><small>${contagem.get(estrato) || 0}</small></button>`;
};

export const desenharEstratos = () => {
  const grupo = estado.grupos.find(g => g.id === "estrato");
  const contagem = contar(filtrar(estado.catalogo.plantas, estado.grupos, estado, "estrato"), grupo);
  const area = document.querySelector("#estratos");
  area.classList.toggle("com-escolha", Boolean(estado.filtros.estrato?.size));
  area.innerHTML = html`${ESTRATOS.map(botaoDeEstrato(contagem))}`;
};

const linhaDaLista = p => html`<li data-endereco="${p.endereco}">
  <a href="${enderecoDaFicha(p)}">${miniatura(p)}<span class="dados">
    <strong>${p.titulo}</strong>
    ${!vazio(p.cient) && p.cient !== p.titulo ? html`<em>${p.cient}</em>` : ""}
    <span class="situacao">${[p.estratoL.join(" e "), p.sucSafL.length ? "" : p.tipoL.join(" e ")].filter(Boolean).join(", ") || p.usosL.join(", ")}${p.sucSafL.length ? html` ${linhaDoTempo(p)} ${resumoDaSucessao(p)}` : ""}</span>
    ${p.snif?.ameaca ? html`<span class="alerta">${p.ameacaL[0]}</span>` : ""}${p.invasora ? html`<span class="alerta">Invasora de alto impacto</span>` : ""}
  </span></a>${botaoConsorcio(p, estaNaSelecao(p))}</li>`;

const COLUNAS_TABELA = [
  ["nomeExib", "Nome comum"], ["cient", "Nome científico"], ["familia", "Família"], ["tipo", "Tipo"], ["usos", "Usos"], ["estratoL", "Estrato"], ["sucSaf", "Sucessão SAF"],
  ["sucEco", "Suc. ecológica"], ["sistema", "Sistema"], ["ciclo", "Ciclo SAF"], ["colher", "Tempo para colher"], ["porte", "Porte"], ["origem", "Origem"], ["biomas", "Biomas"],
  ["funcL", "Funções"], ["funcao", "Função"], ["renda", "Renda"], ["ameacaL", "Ameaça MMA"], ["fonteL", "Fonte"],
];
const celula = (p, campo) => (campo === "nomeExib" ? html`<th scope="row"><a href="${enderecoDaFicha(p)}">${p.nomeExib}</a></th>` : html`<td class="${campo}">${texto(p[campo])}</td>`);
const tabela = plantas => html`<div class="rolagem" tabindex="0" role="region" aria-label="Tabela de plantas"><table>
  <thead><tr>${COLUNAS_TABELA.map(([, titulo]) => html`<th scope="col">${titulo}</th>`)}</tr></thead>
  <tbody>${plantas.map(p => html`<tr>${COLUNAS_TABELA.map(([campo]) => celula(p, campo))}</tr>`)}</tbody></table></div>`;

const vazia = html`<div class="vazia"><p>Nenhuma planta com essa busca e esses filtros.</p><button type="button" class="botao" data-acao="limpar">Limpar busca e filtros</button></div>`;

const filtrosAtivos = () => html`${estado.grupos.flatMap(g => [...(estado.filtros[g.id] || [])].map(v => html`<button type="button" class="opcao marcada" data-acao="filtrar" data-grupo="${g.id}" data-valor="${v}" aria-label="Tirar filtro ${v}">${v}${icone("fechar")}</button>`))}
  ${estado.soSelecao ? html`<button type="button" class="opcao marcada" data-acao="so-selecao">Só o meu consórcio${icone("fechar")}</button>` : ""}`;

export const desenharLista = ({ doInicio = true } = {}) => {
  if (doInicio) mostradas = POR_VEZ;
  const { lista, modo, catalogo } = estado;
  const visiveis = lista.slice(0, mostradas);
  const n = quantosFiltros();
  document.querySelector("#contagem").textContent = lista.length === catalogo.plantas.length ? plural(lista.length, "planta", "plantas") : `${numero(lista.length)} de ${numero(catalogo.plantas.length)} plantas`;
  document.querySelector("#n-filtros").textContent = n || "";
  document.querySelector("#ativos").innerHTML = String(filtrosAtivos()).trim();
  document.querySelector("#modo").setAttribute("aria-pressed", String(modo === "tabela"));
  document.body.classList.toggle("em-tabela", modo === "tabela");
  document.querySelector("#lista").innerHTML = !lista.length ? vazia : modo === "tabela" ? tabela(visiveis) : html`<ul class="lista">${visiveis.map(linhaDaLista)}</ul>`;
  document.querySelector("#mais").hidden = lista.length <= mostradas;
};

export const marcarAberta = p => document.querySelectorAll("#lista li").forEach(li => li.classList.toggle("aberta", li.dataset.endereco === p?.endereco));

/** Mostra mais plantas quando o fim da lista se aproxima. */
export const prepararLista = () => {
  document.querySelector("#ordem").innerHTML = html`${Object.entries(ORDENS).map(([id, o]) => html`<option value="${id}">${o.rotulo}</option>`)}`;
  const mostrarMais = () => {
    if (estado.lista.length <= mostradas) return;
    const inicio = mostradas;
    mostradas += POR_VEZ;
    if (estado.modo === "tabela") return desenharLista({ doInicio: false });
    document.querySelector("#lista ul").insertAdjacentHTML("beforeend", html`${estado.lista.slice(inicio, mostradas).map(linhaDaLista)}`);
    document.querySelector("#mais").hidden = estado.lista.length <= mostradas;
  };
  document.querySelector("#mais").addEventListener("click", mostrarMais);
  new IntersectionObserver(([alvo]) => alvo.isIntersecting && mostrarMais(), { rootMargin: "800px" }).observe(document.querySelector("#mais"));
};
