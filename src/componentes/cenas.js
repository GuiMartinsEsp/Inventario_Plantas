// Cenas em perfil: a altura do desenho mostra o estrato.
import { ESTRATOS } from "../dominio/vocabulario.js";
import { cru, html } from "./marcacao.js";
import { ALTURAS, estratoMaisAlto, figuraDe, plantar } from "./silhuetas.js";

/** Miniatura da lista: marcas de estrato à esquerda e a planta na altura que ocupa. */
export const miniatura = p => {
  const altura = (ALTURAS[estratoMaisAlto(p)] ?? 0.7) * 56;
  const marcas = ESTRATOS.map((e, i) => `<rect class="${p.estratoL.includes(e) ? "marca sim" : "marca"}" x="4" y="${5 + i * 12}" width="4" height="9" rx="2"/>`);
  return html`<svg class="miniatura" viewBox="0 0 72 68" aria-hidden="true">${cru(marcas.join("") + plantar(figuraDe(p), 41, 64, altura))}</svg>`;
};

const LARGURA = 400;
const CHAO = 214;
const TOPO = 26;
const FAIXA = (CHAO - TOPO) / ESTRATOS.length;

/** Capa da ficha: os cinco estratos com a planta no lugar dela. */
export const cenaDaPlanta = p => {
  const estrato = estratoMaisAlto(p);
  const linhas = ESTRATOS.map((e, i) => {
    const y = TOPO + i * FAIXA;
    const ocupado = p.estratoL.includes(e);
    return `<rect class="faixa faixa-${i}${ocupado ? " ocupada" : ""}" x="-60" y="${y}" width="2000" height="${FAIXA + 0.5}"/>
      <text class="${ocupado ? "nome-faixa sim" : "nome-faixa"}" x="20" y="${y + FAIXA / 2 + 5}">${e}</text>`;
  });
  const tamanho = estrato ? CHAO - TOPO - ESTRATOS.indexOf(estrato) * FAIXA - 4 : 130;
  const desenho = plantar(figuraDe(p), 262, CHAO + 3, estrato === "Rasteiro" ? 60 : tamanho);
  return html`<svg class="cena" viewBox="0 0 ${LARGURA} 236" preserveAspectRatio="xMinYMax meet" aria-hidden="true">
    ${cru(estrato ? linhas.join("") : "")}<rect class="chao" x="-60" y="${CHAO}" width="2000" height="30"/>${cru(desenho)}</svg>`;
};

const FUNDOS = { Emergente: "longe-3", Alto: "longe-2", "Médio": "longe-1", Baixo: "", Rasteiro: "" };
const MAXIMO_POR_CAMADA = { Emergente: 4, Alto: 5, "Médio": 6, Baixo: 8, Rasteiro: 8 };
const MEIO_DA_CENA = 380;
const DESVIOS = [0.5, 0.25, 0.75, 0.4, 0.6];

/** Perfil do consórcio numa etapa. camadas = [{ estrato, plantas }], do alto para o chão. */
export const cenaDoConsorcio = camadas => {
  const largura = 640;
  const chao = 262;
  const desenhos = camadas.flatMap(({ estrato, plantas }, nivel) => {
    const visiveis = plantas.slice(0, MAXIMO_POR_CAMADA[estrato]);
    const trecho = visiveis.length > 3 ? largura : MEIO_DA_CENA; // poucas plantas ficam no centro, visíveis no celular
    const passo = trecho / Math.max(visiveis.length, 1);
    const inicio = (largura - trecho) / 2 + DESVIOS[nivel] * passo;
    return visiveis.map((p, i) => plantar(figuraDe(p, estrato), inicio + i * passo, chao + 2, ALTURAS[estrato] * 246, FUNDOS[estrato]));
  });
  return html`<svg class="cena-consorcio" viewBox="0 0 ${largura} 286" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <rect class="chao" x="0" y="${chao}" width="${largura}" height="26"/>${cru(desenhos.join(""))}</svg>`;
};
