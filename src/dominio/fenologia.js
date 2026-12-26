// Meses de flor e de fruto maduro, por estado. Minas Gerais vem primeiro; sem dado de Minas, vale o do lugar mais parecido.
import { MESES } from "./vocabulario.js";
import { normalizar } from "./nomes.js";

export const ESTADOS = {
  MG: "Minas Gerais", SP: "São Paulo", DF: "Distrito Federal", GO: "Goiás", RJ: "Rio de Janeiro", ES: "Espírito Santo", MS: "Mato Grosso do Sul",
  BA: "Bahia", PR: "Paraná", CEAGESP: "Oferta no mercado de São Paulo (CEAGESP)", BR: "Brasil, sem estado indicado", MT: "Mato Grosso", SC: "Santa Catarina", RS: "Rio Grande do Sul", TO: "Tocantins", PI: "Piauí",
  MA: "Maranhão", CE: "Ceará", PE: "Pernambuco", SE: "Sergipe", AL: "Alagoas", PB: "Paraíba", RN: "Rio Grande do Norte", PA: "Pará", RO: "Rondônia",
  AC: "Acre", AM: "Amazonas", AP: "Amapá", RR: "Roraima",
};
const PROXIMIDADE = Object.keys(ESTADOS);

const somar = (a, b) => MESES.map((_, i) => (a?.[i] === "1" || b[i] === "1" ? "1" : "0")).join("");

/** Junta outro registro ao que a planta já tem. feno = { flor: { MG: "110000000001" }, fruto: {…}, refs: [2] } */
export const somarFenologia = (feno = { flor: {}, fruto: {}, refs: [] }, { ref, flor, fruto }) => {
  const juntar = (atual, novo) => ({ ...atual, ...Object.fromEntries(Object.entries(novo).map(([uf, meses]) => [uf, somar(atual[uf], meses)])) });
  return { flor: juntar(feno.flor, flor), fruto: juntar(feno.fruto, fruto), refs: [...new Set([...feno.refs, ref])] };
};

export const estadosEmOrdem = (...partes) => PROXIMIDADE.filter(uf => partes.some(p => p[uf]));

export const mesesMarcados = codigo => MESES.filter((_, i) => codigo?.[i] === "1");

/** "110000000001" → "dez a fev" */
export const faixasDeMeses = codigo => {
  const tem = i => codigo[(i + 12) % 12] === "1";
  if (!codigo.includes("0")) return "ano todo";
  return MESES.flatMap((mes, inicio) => {
    if (!tem(inicio) || tem(inicio - 1)) return [];
    let fim = inicio;
    while (tem(fim + 1)) fim++;
    return [fim === inicio ? mes : `${mes} a ${MESES[fim % 12]}`];
  }).join(" e ").toLowerCase();
};

const NOME_DO_MES = MESES.map(m => m.toLowerCase());
const PERIODO = new RegExp(`\\b(${NOME_DO_MES.join("|")})[a-z]*(?:\\s*(?:a|e|ate|-)\\s*(${NOME_DO_MES.join("|")})[a-z]*)?\\b`, "g");

/** Lê os meses que a planilha traz por extenso ou abreviados: "Entre dezembro e abril", "JAN - ABR". */
export const mesesDoTexto = texto => {
  const codigo = Array(12).fill("0");
  for (const [, de, ate = de] of normalizar(texto).matchAll(PERIODO)) {
    const inicio = NOME_DO_MES.indexOf(de);
    const duracao = (NOME_DO_MES.indexOf(ate) - inicio + 12) % 12;
    for (let i = 0; i <= duracao; i++) codigo[(inicio + i) % 12] = "1";
  }
  return codigo.join("");
};
