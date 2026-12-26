// Arquivos que saem do app: CSV das plantas e cópia da seleção.
const COLUNAS_CSV = [
  ["nomeExib", "Nome comum"], ["cient", "Nome científico"], ["familia", "Família"], ["tipo", "Tipo"], ["usos", "Usos específicos"],
  ["estratoL", "Estrato"], ["sucEco", "Gr. Suc. Ecológico"], ["sistema", "Sistema SAF"], ["sucSaf", "Gr. Suc. SAF"], ["ciclo", "Ciclo de vida SAF"],
  ["colher", "Tempo para colher"], ["porte", "Porte"], ["espLinha", "Esp. Linha (m)"], ["espEntre", "Esp. Entrelinha (m)"], ["origem", "Origem"],
  ["biomas", "Biomas"], ["funcL", "Funções ecológicas"], ["funcao", "Função"], ["renda", "Potencial de Renda"], ["plantio", "Plantio"],
  ["manejo", "Manejo"], ["floracaoL", "Meses de floração"], ["mesesL", "Meses de fruto maduro ou colheita"], ["obs", "Observações"], ["ameacaL", "Ameaça MMA 148/2022"], ["base", "Base de dados"], ["dofL", "Lista DOF"], ["fonteL", "Fonte"],
];

export const texto = v => {
  if (Array.isArray(v)) return v.join(", ");
  if (v === true) return "Sim";
  return v === null || v === undefined || v === false ? "" : String(v);
};

const baixar = (conteudo, nome, tipo) => {
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  link.download = nome;
  document.body.append(link);
  link.click();
  setTimeout(() => { URL.revokeObjectURL(link.href); link.remove(); }, 500);
};

export const montarCsv = plantas => {
  const celula = v => `"${texto(v).replace(/"/g, '""')}"`;
  const linhas = [COLUNAS_CSV.map(c => celula(c[1])), ...plantas.map(p => COLUNAS_CSV.map(([k]) => celula(p[k])))];
  return `\uFEFF${linhas.map(l => l.join(";")).join("\r\n")}`;
};

export const baixarCsv = plantas => baixar(montarCsv(plantas), `plantas_${plantas.length}.csv`, "text/csv;charset=utf-8");
export const baixarSelecao = selecao => baixar(JSON.stringify({ fav: [...selecao] }), "plantas_selecao.json", "application/json");
export const lerArquivoDeSelecao = async arquivo => {
  const { fav } = JSON.parse(await arquivo.text());
  if (!Array.isArray(fav)) throw new Error("arquivo sem seleção");
  return fav;
};
