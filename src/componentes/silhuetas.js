// Desenhos das plantas. Cada um fica num quadro 100 × 100 com o chão em y = 100.
import { ESTRATOS } from "../dominio/vocabulario.js";

const arred = n => Math.round(n * 10) / 10;

/** Folha que sai de (x, y) no ângulo dado (0 = para cima, positivo = direita). */
const folha = (x, y, angulo, comprimento, largura, classe = "copa") =>
  `<path class="${classe}" transform="translate(${x} ${y}) rotate(${angulo})" d="M0 0C${-largura} ${arred(-comprimento * 0.35)} ${arred(-largura * 0.7)} ${arred(-comprimento * 0.8)} 0 ${-comprimento}C${arred(largura * 0.7)} ${arred(-comprimento * 0.8)} ${largura} ${arred(-comprimento * 0.35)} 0 0Z"/>`;
const bola = (x, y, rx, ry = rx, classe = "copa") => `<ellipse class="${classe}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"/>`;
const caule = (d, largura = 3, classe = "traco") => `<path class="${classe}" d="${d}" stroke-width="${largura}"/>`;
const tronco = d => `<path class="tronco" d="${d}"/>`;

const FIGURAS = {
  emergente: tronco("M45 100C48 74 48 52 46 34L54 34C53 52 53 74 57 100Z") + caule("M50 48L30 28M50 44L70 26", 3.5)
    + bola(50, 24, 37, 13, "sombra") + bola(28, 23, 17, 11) + bola(51, 15, 25, 13) + bola(73, 23, 16, 10) + bola(44, 11, 16, 7, "luz") + bola(24, 19, 9, 5, "luz"),
  alto: tronco("M45 100C48 82 48 66 45 50L55 50C53 66 53 82 57 100Z") + caule("M50 66L35 50M50 62L66 46", 3.5)
    + bola(50, 45, 32, 19, "sombra") + bola(29, 39, 18, 16) + bola(70, 39, 18, 16) + bola(50, 24, 25, 21) + bola(43, 17, 15, 11, "luz") + bola(24, 33, 9, 7, "luz"),
  medio: tronco("M44 100C47 88 47 76 43 62L56 62C54 76 54 88 58 100Z")
    + bola(50, 54, 40, 22, "sombra") + bola(28, 46, 24, 22) + bola(72, 47, 23, 21) + bola(50, 30, 30, 25) + bola(41, 22, 18, 13, "luz") + bola(22, 38, 12, 9, "luz"),
  palmeira: tronco("M46 100C49 78 49 56 47 34L53 34C54 56 55 78 57 100Z")
    + [-128, -98, -66, -34].map(a => folha(50, 34, a, 44, 8, "sombra")).join("") + [128, 98, 66, 34, 2].map(a => folha(50, 34, a, 42, 8)).join("")
    + [-50, 18].map(a => folha(50, 34, a, 36, 5, "luz")).join("") + bola(46, 39, 4, 4, "fruto") + bola(54, 40, 4, 4, "fruto"),
  pinheiro: tronco("M46 100L48 14L52 14L55 100Z") + caule("M50 46C34 46 20 40 14 26M50 46C66 46 80 40 86 26M50 36C40 36 32 30 28 18M50 36C60 36 68 30 72 18", 3)
    + bola(14, 24, 13, 8, "sombra") + bola(86, 24, 13, 8, "sombra") + bola(30, 16, 14, 8) + bola(70, 16, 14, 8) + bola(50, 10, 16, 8) + bola(46, 7, 9, 4, "luz") + bola(26, 13, 7, 4, "luz"),
  arbusto: caule("M50 100L50 60M50 90L30 62M50 90L70 62", 4) + bola(50, 74, 44, 20, "sombra") + bola(24, 62, 22, 22) + bola(76, 63, 21, 21) + bola(50, 42, 30, 30)
    + bola(41, 32, 16, 13, "luz") + bola(18, 54, 10, 8, "luz") + bola(66, 52, 4, 4, "fruto") + bola(34, 60, 4, 4, "fruto") + bola(80, 70, 4, 4, "fruto"),
  hortalica: [-72, 72, -48, 48].map(a => folha(50, 100, a, 62, 24, "sombra")).join("") + [-26, 26].map(a => folha(50, 100, a, 76, 26)).join("")
    + folha(50, 100, 0, 82, 24, "luz") + caule("M50 100L50 34M50 100L24 46M50 100L76 46", 2, "nervura"),
  erva: caule("M50 100C49 70 50 40 50 14M50 100C42 80 32 62 26 44M50 100C58 80 68 62 76 42", 3)
    + [[50, 72, -58], [50, 72, 58], [50, 50, -52], [50, 50, 52], [50, 30, -40], [50, 30, 40]].map(([x, y, a]) => folha(x, y, a, 28, 8)).join("")
    + [[33, 60, -70], [27, 46, -20], [68, 58, 70], [75, 44, 22]].map(([x, y, a]) => folha(x, y, a, 26, 8, "sombra")).join("") + folha(50, 20, 0, 20, 7, "luz"),
  grao: caule("M50 100L50 18", 5) + [[78, -62], [58, 58], [40, -44], [28, 40]].map(([y, a], i) => folha(50, y, a, 48, 8, i % 2 ? "sombra" : "copa")).join("")
    + folha(56, 66, 16, 30, 9, "luz") + folha(57, 62, 16, 24, 6, "fruto") + caule("M50 20L50 2M50 14L42 4M50 14L58 4", 2.5, "espiga"),
  tuberculo: folha(38, 72, 180, 28, 11, "raiz") + folha(62, 72, 180, 26, 10, "raiz") + folha(50, 70, 180, 30, 12, "raiz")
    + caule("M50 72L50 30M50 72L30 40M50 72L70 40", 3) + [-90, -35].map(a => folha(32, 42, a, 28, 9, "sombra")).join("") + [90, 35].map(a => folha(68, 42, a, 28, 9, "sombra")).join("")
    + [-60, 60, -20, 20].map(a => folha(50, 34, a, 32, 9)).join("") + folha(50, 34, 0, 32, 7, "luz"),
  trepadeira: tronco("M47 100L47 4L53 4L53 100Z") + caule("M50 100C22 90 76 78 50 66C24 54 76 44 50 32C32 24 62 16 50 6", 3.5)
    + [[33, 86, -70], [66, 76, 70], [34, 56, -70], [67, 45, 70], [38, 24, -60], [54, 8, 40]].map(([x, y, a], i) => folha(x, y, a, 26, 14, i % 2 ? "sombra" : "copa")).join(""),
  cacto: `<path class="copa" d="M40 100V22a10 10 0 0 1 20 0V100Z"/><path class="sombra" d="M50 100V12a10 10 0 0 1 10 10V100Z"/>`
    + caule("M41 66H26a4 4 0 0 1-4-4V44M59 56H74a4 4 0 0 0 4-4V32", 13, "braco") + bola(50, 11, 7, 5, "fruto"),
  flor: caule("M50 100C51 80 49 60 50 38", 3.5) + folha(50, 88, -58, 40, 12, "sombra") + folha(50, 78, 58, 36, 11)
    + [0, 60, 120, 180, 240, 300].map(a => folha(50, 28, a, 27, 13, "petala")).join("") + bola(50, 28, 8, 8, "miolo"),
  rasteira: caule("M4 96C26 86 38 98 52 90S82 84 97 94", 3) + [[10, 94, -30], [24, 90, 10], [40, 93, -22], [54, 90, 18], [70, 88, -12], [86, 90, 28]].map(([x, y, a], i) => folha(x, y, a, 24, 13, i % 2 ? "sombra" : "copa")).join("") + bola(47, 92, 5, 5, "fruto"),
  muda: caule("M50 100C51 84 49 70 50 52", 4) + folha(50, 60, -62, 46, 18) + folha(50, 60, 62, 46, 18, "sombra") + folha(50, 56, 0, 30, 10, "luz"),
};

const FIGURA_DO_TIPO = {
  Palmeira: "palmeira", Pinheiro: "pinheiro", Arbusto: "arbusto", Hortaliça: "hortalica", Erva: "erva", "Grão": "grao",
  "Tubérculo": "tuberculo", Trepadeira: "trepadeira", "Cactácea": "cacto", Ornamental: "flor", Oleaginosa: "flor", Medicinal: "erva", PANC: "erva",
};
const ARVORE_DO_ESTRATO = { Emergente: "emergente", "Médio": "medio", Baixo: "medio" };

/** Altura do desenho em relação à cena, por estrato. */
export const ALTURAS = { Emergente: 1, Alto: 0.8, "Médio": 0.6, Baixo: 0.42, Rasteiro: 0.26 };

export const estratoMaisAlto = p => ESTRATOS.find(e => p.estratoL.includes(e));

export const figuraDe = (p, estrato = estratoMaisAlto(p)) => {
  const tipo = p.tipoL[0];
  if (tipo === "Árvore") return ARVORE_DO_ESTRATO[estrato] || "alto";
  if (FIGURA_DO_TIPO[tipo]) return FIGURA_DO_TIPO[tipo];
  return estrato === "Rasteiro" ? "rasteira" : "muda";
};

export const instalarSilhuetas = () => {
  const simbolos = Object.entries(FIGURAS).map(([id, desenho]) => `<symbol id="f-${id}" viewBox="0 0 100 100" overflow="visible">${desenho}</symbol>`);
  document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" class="moldes" aria-hidden="true">${simbolos.join("")}</svg>`);
};

/** Trecho de SVG: figura com `tamanho` de altura, apoiada em (x, chao). */
export const plantar = (figura, x, chao, tamanho, classe = "") =>
  `<use href="#f-${figura}" class="${classe}" x="${arred(x - tamanho / 2)}" y="${arred(chao - tamanho)}" width="${arred(tamanho)}" height="${arred(tamanho)}"/>`;
