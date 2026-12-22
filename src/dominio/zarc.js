// ZARC (MAPA) em Minas Gerais: culturas de cada planta e janelas de plantio por solo.
import { vazio, normalizar } from "./nomes.js";
import { MESES } from "./vocabulario.js";

export const REF_ZARC = 40;
const DECENDIOS = 36;
const NAO_INDICADO = ".";

/** Nome científico ou popular, sem acento → culturas da tábua de risco. */
const REGRAS = [
  [/phaseolus vulgaris|^feijao (carioca|preto)/, ["Feijão", "Feijão 2ª Safra"]],
  [/vigna unguiculata|feijao caupi/, ["Feijão Caupi"]],
  [/zea mays|^milho (grao|verde)/, ["Milho 1ª Safra", "Milho 2ª Safra"]],
  [/glycine max|^soja/, ["Soja"]],
  [/oryza|oriza|^arroz/, ["Arroz", "Arroz irrigado"]],
  [/sorghum|^sorgo/, ["Sorgo Granífero", "Sorgo Granífero 2ª Safra", "Sorgo Forrageiro", "Sorgo Forrageiro 2ª Safra"]],
  [/helianthus annuus|^girassol/, ["Girassol"]],
  [/ricinus|rhiicinus|^mamona/, ["Mamona"]],
  [/arachis hypogaea|^amendoim/, ["Amendoim"]],
  [/gossypium hirsutum/, ["Algodão Herbáceo"]],
  [/triticum|^trigo/, ["Trigo"]],
  [/pennisetum glaucum|^milheto/, ["Milheto"]],
  [/sesamum indicum|^gergelim/, ["Gergelim"]],
  [/ananas comosus|^abacaxi/, ["Abacaxi"]],
  [/carica papaya|^mamao\b/, ["Mamão"]],
  [/passiflora edulis|^maracuja$/, ["Maracujá"]],
  [/citrullus lanatus|^melancia/, ["Melancia"]],
  [/cucumis melo|^melao$/, ["Melão"]],
  [/allium cepa|^cebola$/, ["Cebola"]],
  [/allium sativum|^alho$/, ["Alho Nobre"]],
  [/^tomate$/, ["Tomate industrial"]],
  [/solanum tuberosum|^batata$/, ["Batata Mesa"]],
  [/manihot|^mandioca\b/, ["Mandioca (aipim, macaxeira)"]],
  [/saccharum|^cana de acucar/, ["Cana-de-Açúcar (outros fins)"]],
  [/coffea|^cafe$/, ["Café Arábica Implantação", "Café Canéfora Implantação"]],
  [/^banana prata/, ["Banana Prata Implantação"]],
  [/^banana maca/, ["Banana Maçã Implantação"]],
  [/^banana nanica/, ["Banana Cavendish Implantação"]],
  [/citrus sinensis|^laranja$/, ["Laranja Implantação"]],
  [/citrus reticulata|tangerina|bergamota/, ["Tangerina Implantação"]],
  [/^limao/, ["Limão Implantação"]],
  [/theobroma cacao/, ["Cacau Implantação"]],
  [/euterpe oleracea/, ["Açaí Implatação"]],
  [/vitis|^uva$/, ["Uva Mesa"]],
  [/opuntia ficus/, ["Palma Forrageira"]],
];

const SOLOS = {
  1: "Arenoso", 2: "Textura média", 3: "Argiloso", 11: "AD1", 12: "AD2", 13: "AD3", 14: "AD4", 15: "AD5", 16: "AD6",
};
const MANEJOS = { S: "Sequeiro", I: "Irrigado" };

export const culturasDaPlanta = p => {
  const popular = normalizar(p.nomeExib).replace(/[-_]/g, " ").trim();
  const nomes = [vazio(p.cient) ? "" : normalizar(p.cient).trim(), popular].filter(Boolean);
  return [...new Set(REGRAS.filter(([regra]) => nomes.some(n => regra.test(n))).flatMap(([, culturas]) => culturas))];
};

export const juntarZarc = ({ plantas, refs }) => {
  refs[REF_ZARC] = {
    nome: "Zoneamento Agrícola de Risco Climático (ZARC): tábua de risco, safra 2026/2027 e culturas perenes, olerícolas e sem safra",
    autores: "Ministério da Agricultura e Pecuária (MAPA)", ano: 2026,
    link: "https://dados.agricultura.gov.br/dataset/tabua-de-risco-zoneamento-agricola-de-risco-climatico",
  };
  plantas.forEach(p => {
    p.zarcL = culturasDaPlanta(p);
    if (p.zarcL.length && !p.fonteL.includes(REF_ZARC)) p.fonteL.push(REF_ZARC);
  });
};

export const arquivoDaCultura = cultura => normalizar(cultura).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const nomeDaCultura = cultura => cultura
  .replace(/ Impla(n)?tação$/, " (implantação)").replace(" (outros fins)", "")
  .replace(" industrial", " industrial (rasteiro)").replace("Cavendish", "Cavendish (nanica)");

const inicioDo = d => `${(d % 3) * 10 + 1} ${MESES[Math.floor(d / 3)].toLowerCase()}`;
const fimDo = d => {
  const mes = Math.floor(d / 3);
  const dia = d % 3 < 2 ? (d % 3 + 1) * 10 : new Date(2027, mes + 1, 0).getDate();
  return `${dia} ${MESES[mes].toLowerCase()}`;
};

/** Períodos indicados, juntando dezembro com janeiro: ["21 set a 10 jan"]. */
export const janelas = padrao => {
  const indicado = d => padrao[(d + DECENDIOS) % DECENDIOS] !== NAO_INDICADO;
  const todos = Array.from({ length: DECENDIOS }, (_, d) => d);
  if (todos.every(indicado)) return ["ano todo"];
  return todos.filter(d => indicado(d) && !indicado(d - 1)).map(inicio => {
    let fim = inicio;
    while (indicado(fim + 1)) fim++;
    return `${inicioDo(inicio)} a ${fimDo(fim % DECENDIOS)}`;
  });
};

/** Linhas do município, por manejo. Solos vizinhos com a mesma janela viram uma linha só. */
export const linhasDoMunicipio = ({ p: padroes, m: municipios }, indice) => {
  const codigos = Object.entries(municipios[indice] || {}).map(([chave, i]) => ({ manejo: chave[0], solo: Number(chave.slice(1)), padrao: padroes[i] }));
  return Object.keys(MANEJOS).flatMap(manejo => {
    const linhas = [];
    codigos.filter(c => c.manejo === manejo).sort((a, b) => a.solo - b.solo).forEach(({ solo, padrao }) => {
      const ultima = linhas.at(-1);
      if (ultima?.padrao === padrao) ultima.solos.push(SOLOS[solo] || String(solo));
      else linhas.push({ solos: [SOLOS[solo] || String(solo)], padrao });
    });
    return linhas.length ? [{ manejo: MANEJOS[manejo], linhas }] : [];
  });
};
