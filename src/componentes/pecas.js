// Peças pequenas usadas em mais de uma tela.
import { html, cru } from "./marcacao.js";
import { ETAPAS, MESES } from "../dominio/vocabulario.js";

const TRACOS = {
  plantas: "M12 21V9M12 13C7 13 4 10 4 5c5 0 8 3 8 8ZM12 10c0-4 3-7 8-7 0 5-3 8-8 8",
  consorcio: "M3 21h18M6 21v-9M12 21V4M18 21v-6M3.5 12a2.5 2.5 0 0 1 5 0M8.5 7a3.5 3.5 0 0 1 7 0M15.5 15a2.5 2.5 0 0 1 5 0",
  identificar: "M12 21v-6M12 15c0-4-6-3-6-8V4M12 15c0-4 6-3 6-8V4M3.5 6.5 6 4l2.5 2.5M15.5 6.5 18 4l2.5 2.5",
  consultar: "M12 6c-2-1.5-5-2-8-2v14c3 0 6 .5 8 2 2-1.5 5-2 8-2V4c-3 0-6 .5-8 2ZM12 6v14",
  busca: "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM16 16l5 5",
  filtros: "M4 7h9M17 7h3M4 17h3M11 17h9M15 9a2 2 0 1 0 0-4 2 2 0 0 0 0 4ZM9 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z",
  voltar: "M15 5l-7 7 7 7", avancar: "M9 5l7 7-7 7", fechar: "M6 6l12 12M18 6 6 18",
  somar: "M12 5v14M5 12h14", feito: "M5 12.5l4.5 4.5L19 7.5", tabela: "M4 5h16v14H4zM4 10h16M4 14.5h16M10 5v14",
};
export const icone = nome => html`<svg class="icone" viewBox="0 0 24 24" aria-hidden="true">${cru(`<path d="${TRACOS[nome]}"/>`)}</svg>`;

export const enderecoDaFicha = p => `#/planta/${p.endereco}`;
export const numero = n => n.toLocaleString("pt-BR");
export const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`;

/** Linha do tempo: sete trechos, um por etapa da sucessão. */
export const linhaDoTempo = p => html`<span class="tempo" aria-hidden="true">${ETAPAS.map(e => html`<i class="${p.sucSafL.includes(e.valor) ? "sim" : ""}"></i>`)}</span>`;

export const resumoDaSucessao = p => {
  const nomes = ETAPAS.filter(e => p.sucSafL.includes(e.valor)).map(e => e.nome);
  return nomes.length > 2 ? `${nomes[0]} a ${nomes.at(-1)}` : nomes.join(" e ");
};

export const botaoConsorcio = (p, dentro, completo = false) => {
  const acao = dentro ? "Tirar do consórcio" : "Pôr no consórcio";
  return html`<button type="button" class="${completo ? "botao principal" : "somar"}${dentro ? " dentro" : ""}" data-acao="selecionar" data-planta="${p.endereco}"
    aria-pressed="${String(Boolean(dentro))}" aria-label="${acao}: ${p.titulo}">${icone(dentro ? "feito" : "somar")}${completo ? (dentro ? "No consórcio" : "Pôr no consórcio") : ""}</button>`;
};

const INTENSIDADE = ["sem produção", "menor produção", "maior produção"];
/** cod: um número por mês, que escolhe a altura da barra e o texto de `rotulos`. */
export const calendario = ({ nome, cod }, rotulos = INTENSIDADE) => html`<figure class="calendario"><figcaption>${nome}</figcaption>
  <ol>${MESES.map((m, i) => html`<li class="m${cod[i]}" aria-label="${m}: ${rotulos[cod[i]]}"><i></i><span>${m}</span></li>`)}</ol></figure>`;

export const marcavel = (grupo, valor, marcado, quantidade) => html`<button type="button" class="opcao${marcado ? " marcada" : ""}${!quantidade && !marcado ? " sem" : ""}"
  data-acao="filtrar" data-grupo="${grupo}" data-valor="${valor}" aria-pressed="${String(Boolean(marcado))}">${valor} <small>${quantidade}</small></button>`;
