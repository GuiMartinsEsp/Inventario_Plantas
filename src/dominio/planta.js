// Transforma linhas da planilha em plantas com listas prontas para filtrar.
import { vazio, normalizar, maiuscula, partes } from "./nomes.js";
import { COLUNAS, FUNCOES } from "./vocabulario.js";

const LISTAS = ["tipoL", "usosL", "estratoL", "sucEcoL", "sistemaL", "sucSafL", "porteL", "origemL", "biomasL",
  "funcaoL", "rendaL", "propL", "fonteL", "plantioL", "funcL", "extras"];

const marcado = v => v === true || v === 1 || (typeof v === "string" && /^(true|verdadeiro|sim|x|1)$/i.test(v.trim()));

const lerUsos = usos => [...new Set(partes(usos).map(u => (u.toLowerCase() === "alimentação humana" ? "Alimentação" : maiuscula(u))))];

const grupoDeOrigem = origens => {
  if (!origens.length) return "";
  return origens.some(o => /nativa/i.test(o)) ? "Nativa" : "Exótica";
};

/** Planta criada a partir de outra fonte que não a planilha. */
export const plantaVazia = campos => {
  const p = { cient: "", familia: "", origemGrupo: "" };
  LISTAS.forEach(k => { p[k] = []; });
  FUNCOES.forEach(([k]) => { p[k] = false; });
  return Object.assign(p, campos);
};

const completar = (p, extras) => {
  p.nomeExib = vazio(p.nome) ? String(p.cient) : String(p.nome).replace(/\s*\[\d+\]/g, "").trim();
  p.tipoL = partes(p.tipo);
  p.usosL = lerUsos(p.usos);
  p.estratoL = partes(p.estrato).map(maiuscula);
  p.sucEcoL = partes(p.sucEco);
  p.sistemaL = partes(p.sistema);
  p.sucSafL = partes(p.sucSaf);
  p.porteL = partes(p.porte);
  p.origemL = partes(p.origem).map(o => o.replace(/^Exótico/, "Exótica"));
  p.origemGrupo = grupoDeOrigem(p.origemL);
  p.biomasL = partes(p.biomas);
  p.funcaoL = partes(p.funcao);
  p.rendaL = partes(p.renda);
  p.propL = partes(p.propriedades);
  p.fonteL = (String(p.fonte ?? "").match(/\d+/g) || []).map(Number);
  p.plantioL = partes(p.plantio).filter(x => !/recalcitrante/i.test(x)).map(maiuscula);
  FUNCOES.forEach(([k]) => { p[k] = marcado(p[k]); });
  p.funcL = FUNCOES.filter(([k]) => p[k]).map(([, rotulo]) => rotulo);
  p.extras = extras.map(h => [h, p[`x_${h}`]]).filter(([, v]) => !vazio(v));
  p.busca = textoDeBusca(p);
  return p;
};

export const textoDeBusca = (p, ...outros) =>
  normalizar([p.nome, p.cient, p.familia, p.tipo, p.usos, p.obs, p.usosDet, p.manejo, p.biomas, p.origem, ...outros].join(" | "));

export const temColunasConhecidas = cabecalho => cabecalho.some(h => COLUNAS[String(h ?? "").trim()]);

export const lerPlantas = ([cabecalho, ...linhas]) => {
  const titulo = h => String(h ?? "").trim();
  const campos = cabecalho.map(h => COLUNAS[titulo(h)] || (h ? `x_${titulo(h)}` : null));
  const extras = cabecalho.map(titulo).filter((h, i) => h && campos[i].startsWith("x_"));
  return linhas.flatMap((linha, id) => {
    const p = { id };
    campos.forEach((campo, i) => { if (campo) p[campo] = linha[i]; });
    if (vazio(p.nome) && vazio(p.cient)) return [];
    return [completar(p, extras)];
  });
};
