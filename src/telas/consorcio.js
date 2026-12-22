// Tela Consórcio: o perfil da agrofloresta em cada etapa da sucessão.
import { html } from "../componentes/marcacao.js";
import { cenaDoConsorcio } from "../componentes/cenas.js";
import { enderecoDaFicha, icone, plural } from "../componentes/pecas.js";
import { ESTRATOS, ETAPAS, OCUPACAO } from "../dominio/vocabulario.js";
import { mapaDeOcupacao, ocupantes, primeiraEtapaOcupada, semLugar } from "../dominio/consorcio.js";
import { estado, plantasSelecionadas, estaNaSelecao } from "../estado.js";

const escolhaDaEtapa = (plantas, atual) => {
  const mapa = mapaDeOcupacao(plantas);
  return html`<div class="mapa" role="group" aria-label="Etapa da sucessão">${ETAPAS.map((etapa, i) => html`<button type="button" data-acao="etapa" data-etapa="${i}" aria-pressed="${String(i === atual)}" aria-label="${etapa.nome}, ${etapa.tempo}">
    ${ESTRATOS.map((_, j) => html`<i class="${mapa[j][i] ? "sim" : ""}">${mapa[j][i] || ""}</i>`)}<span>${etapa.curto}</span></button>`)}</div>`;
};

const nomeDaPlanta = todas => p => html`<li><a class="${todas && estaNaSelecao(p) ? "dentro" : ""}" href="${enderecoDaFicha(p)}">${p.titulo}</a></li>`;

const camada = (etapa, todas) => ({ estrato, plantas }) => html`<section class="camada${plantas.length ? "" : " livre"}"><h2>${estrato}<small>${OCUPACAO[estrato]}</small></h2>
  ${plantas.length ? html`<ul>${plantas.map(nomeDaPlanta(todas))}</ul>` : html`<p>${todas ? "Nenhuma planta na lista" : "Falta planta"}</p>`}
  ${todas ? "" : html`<button type="button" class="botao" data-acao="opcoes" data-estrato="${estrato}" data-etapa="${etapa}" aria-label="Ver opções para o estrato ${estrato.toLowerCase()}">Ver opções${icone("avancar")}</button>`}</section>`;

const sobras = plantas => (plantas.length ? html`<p class="dica">${plural(plantas.length, "planta fica", "plantas ficam")} de fora do perfil por falta de estrato ou sucessão na planilha${plantas.length <= 12 ? html`: ${plantas.map((p, i) => html`${i ? ", " : ""}<a href="${enderecoDaFicha(p)}">${p.titulo}</a>`)}` : ""}.</p>` : "");

export const desenharConsorcio = () => {
  const minhas = plantasSelecionadas();
  const todas = estado.consorcio.todas || !minhas.length;
  const plantas = todas ? estado.catalogo.plantas : minhas;
  const atual = estado.consorcio.etapa ?? primeiraEtapaOcupada(plantas);
  const etapa = ETAPAS[atual];
  const camadas = ESTRATOS.map(estrato => ({ estrato, plantas: ocupantes(plantas, estrato, etapa) }));
  document.querySelector("#consorcio").innerHTML = html`<div class="palco">
    <header><h1>${etapa.nome}, ${etapa.tempo}</h1><div class="alternar" role="group" aria-label="Plantas mostradas">
      <button type="button" data-acao="minhas" aria-pressed="${String(!todas)}" ${minhas.length ? "" : "disabled"}>Meu consórcio (${minhas.length})</button>
      <button type="button" data-acao="todas" aria-pressed="${String(todas)}">Todas as plantas</button></div></header>
    ${cenaDoConsorcio(camadas)}${escolhaDaEtapa(plantas, atual)}</div>
    <div class="camadas">${minhas.length ? "" : html`<p class="falta">Seu consórcio ainda está vazio. Toque em + nas plantas para montar o seu e ver aqui que estrato falta em cada etapa.</p>`}
    ${camadas.map(camada(atual, todas))}${sobras(semLugar(plantas))}
    ${minhas.length ? html`<p class="acoes"><button type="button" class="botao" data-acao="csv-consorcio">Baixar meu consórcio em CSV</button></p>` : ""}</div>`;
};
