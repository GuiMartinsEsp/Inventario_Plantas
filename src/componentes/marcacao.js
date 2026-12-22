// Modelo de HTML que escapa tudo o que vem dos dados. `cru` marca o que já é HTML.
class Marcacao {
  constructor(texto) { this.texto = texto; }
  toString() { return this.texto; }
}

const TROCAS = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
const escapar = s => String(s).replace(/[&<>"']/g, c => TROCAS[c]);

const imprimir = v => {
  if (v === null || v === undefined || v === false || v === true) return "";
  if (Array.isArray(v)) return v.map(imprimir).join("");
  return v instanceof Marcacao ? v.texto : escapar(v);
};

export const cru = texto => new Marcacao(texto);
export const html = (trechos, ...valores) =>
  new Marcacao(trechos.reduce((saida, trecho, i) => saida + trecho + (i < valores.length ? imprimir(valores[i]) : ""), ""));

/** Só aceita links da web ou arquivos locais da biblioteca. */
export const linkSeguro = url => (/^(https?:\/\/|biblioteca\/)/i.test(String(url ?? "").trim()) ? String(url).trim() : "");
