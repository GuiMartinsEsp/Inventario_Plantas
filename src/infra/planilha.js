// Lê um .xlsx no navegador. O leitor (SheetJS) só é baixado quando necessário.
import { temColunasConhecidas } from "../dominio/planta.js";

const LEITOR = "https://cdn.sheetjs.com/xlsx-0.20.3/package/dist/xlsx.full.min.js";

const carregarLeitor = () => {
  if (window.XLSX) return Promise.resolve();
  return new Promise((pronto, falhou) => {
    const script = document.createElement("script");
    script.src = LEITOR;
    script.onload = pronto;
    script.onerror = () => falhou(new Error("sem internet para carregar o leitor de Excel"));
    document.head.append(script);
  });
};

/** Devolve { plantas, refs, gerado }; refs é null quando não há aba de referências. */
export const lerPlanilha = async arquivo => {
  await carregarLeitor();
  const livro = XLSX.read(await arquivo.arrayBuffer(), { type: "array" });
  const linhas = aba => XLSX.utils.sheet_to_json(livro.Sheets[aba], { header: 1, defval: null, raw: true }).filter(l => l.some(c => c !== null && c !== ""));
  const plantas = linhas(livro.SheetNames.find(n => /plantas/i.test(n)) || livro.SheetNames[0]);
  if (!plantas.length || !temColunasConhecidas(plantas[0])) throw new Error('não encontrei as colunas esperadas, como "Nome comum"');
  const abaRefs = livro.SheetNames.find(n => /refer/i.test(n));
  return { plantas, refs: abaRefs ? linhas(abaRefs) : null, gerado: `${arquivo.name}, importada em ${new Date().toLocaleDateString("pt-BR")}` };
};
