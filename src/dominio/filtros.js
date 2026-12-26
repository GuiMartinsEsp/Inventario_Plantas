// Regras de busca, filtro e ordem da lista de plantas.
import { vazio, normalizar } from "./nomes.js";
import { ESTRATOS, SUCESSAO, SUCESSAO_ECOLOGICA, PORTES, RENDAS, TEMPOS_DE_VIDA, MESES, FUNCOES, AMEACAS } from "./vocabulario.js";
import { chaveDaSelecao } from "./catalogo.js";

export const rotuloDaFonte = (refs, id) => `[${id}] ${(refs[id]?.nome || "").slice(0, 40)}`;

const situacaoNaChave = p => {
  if (p.chaveOk) return "Família na chave";
  return p.famChave ? "Família fora da chave" : "Sem família na planilha";
};

/** Cada grupo diz que valores uma planta tem. `todos`: a planta precisa ter todos os marcados. */
export const criarGrupos = ({ refs }) => [
  { id: "estrato", tema: "No sistema", titulo: "Estrato", valores: p => p.estratoL, ordem: ESTRATOS },
  { id: "sucSaf", tema: "No sistema", titulo: "Sucessão no SAF", valores: p => p.sucSafL, ordem: SUCESSAO },
  { id: "func", tema: "No sistema", titulo: "Funções ecológicas", valores: p => p.funcL, ordem: FUNCOES.map(f => f[1]), todos: true },
  { id: "sistema", tema: "No sistema", titulo: "Sistema SAF", valores: p => p.sistemaL },
  { id: "funcao", tema: "No sistema", titulo: "Papel na biomassa", valores: p => p.funcaoL },
  { id: "vidaTab", tema: "No sistema", titulo: "Tempo de vida", valores: p => p.vidaTabL || [], ordem: TEMPOS_DE_VIDA },
  { id: "porte", tema: "No sistema", titulo: "Porte", valores: p => p.porteL, ordem: PORTES },
  { id: "sucEco", tema: "No sistema", titulo: "Sucessão ecológica", valores: p => p.sucEcoL, ordem: SUCESSAO_ECOLOGICA },
  { id: "tipo", tema: "Uso e colheita", titulo: "Tipo de planta", valores: p => p.tipoL },
  { id: "usos", tema: "Uso e colheita", titulo: "Usos", valores: p => p.usosL },
  { id: "floracao", tema: "Uso e colheita", titulo: "Mês de floração", valores: p => p.floracaoL || [], ordem: MESES },
  { id: "meses", tema: "Uso e colheita", titulo: "Mês de fruto maduro ou colheita", valores: p => p.mesesL || [], ordem: MESES },
  { id: "renda", tema: "Uso e colheita", titulo: "Potencial de renda", valores: p => p.rendaL, ordem: RENDAS },
  { id: "plantio", tema: "Uso e colheita", titulo: "Forma de plantio", valores: p => p.plantioL },
  { id: "zarc", tema: "Uso e colheita", titulo: "Zoneamento de plantio (ZARC, MG)", valores: p => [p.zarcL.length ? "Com ZARC" : "Sem ZARC"] },
  { id: "origem", tema: "Origem e conservação", titulo: "Origem", valores: p => (p.origemGrupo ? [p.origemGrupo] : []) },
  { id: "origemDet", tema: "Origem e conservação", titulo: "Região de origem", valores: p => p.origemL },
  { id: "biomas", tema: "Origem e conservação", titulo: "Biomas", valores: p => p.biomasL },
  { id: "uf", tema: "Origem e conservação", titulo: "Estado de ocorrência", valores: p => p.snif?.ufs || [] },
  { id: "ameaca", tema: "Origem e conservação", titulo: "Ameaça de extinção (MMA 148/2022)", valores: p => p.ameacaL || [], ordem: [AMEACAS.CR, AMEACAS.EN, AMEACAS.VU, "Não listada"] },
  { id: "endem", tema: "Origem e conservação", titulo: "Endemismo", valores: p => (p.snif ? [p.snif.endemica ? "Endêmica do Brasil" : "Não endêmica"] : []) },
  { id: "familia", tema: "Origem e conservação", titulo: "Família", valores: p => (vazio(p.familia) ? [] : [String(p.familia).trim()]) },
  { id: "base", tema: "De onde vem o dado", titulo: "Base de dados", valores: p => [p.base] },
  { id: "dof", tema: "De onde vem o dado", titulo: "Lista DOF (IBAMA)", valores: p => p.dofL || [] },
  { id: "bib", tema: "De onde vem o dado", titulo: "Citada na biblioteca", valores: p => p.bibL || [] },
  { id: "fonte", tema: "De onde vem o dado", titulo: "Referência", valores: p => p.fonteL.map(id => rotuloDaFonte(refs, id)) },
  { id: "prop", tema: "De onde vem o dado", titulo: "Propriedades que utilizam", valores: p => p.propL },
  { id: "chave", tema: "De onde vem o dado", titulo: "Chave de identificação", valores: p => [situacaoNaChave(p)] },
];

const atende = (grupo, marcados, p) => {
  if (!marcados?.size) return true;
  const valores = grupo.valores(p);
  return grupo.todos ? [...marcados].every(v => valores.includes(v)) : valores.some(v => marcados.has(v));
};

/** criterios = { busca, filtros: {grupo: Set}, soSelecao, selecao: Set }. `ignorar` serve para contar opções. */
export const filtrar = (plantas, grupos, { busca, filtros, soSelecao, selecao }, ignorar) => {
  const termos = normalizar(busca).split(/\s+/).filter(Boolean);
  const ativos = grupos.filter(g => g.id !== ignorar && filtros[g.id]?.size);
  return plantas.filter(p =>
    (!soSelecao || selecao.has(chaveDaSelecao(p)))
    && termos.every(t => p.busca.includes(t))
    && ativos.every(g => atende(g, filtros[g.id], p)));
};

export const contar = (plantas, grupo) => {
  const total = new Map();
  plantas.forEach(p => new Set(grupo.valores(p)).forEach(v => total.set(v, (total.get(v) || 0) + 1)));
  return total;
};

export const ordenarValores = (contagem, ordem) => {
  const posicao = v => { const i = ordem.indexOf(v); return i < 0 ? 99 : i; };
  const criterio = ordem
    ? (a, b) => posicao(a) - posicao(b) || a.localeCompare(b, "pt")
    : (a, b) => contagem.get(b) - contagem.get(a) || a.localeCompare(b, "pt");
  return [...contagem.keys()].sort(criterio);
};

const comparar = (a, b) => String(a || "~").localeCompare(String(b || "~"), "pt", { sensitivity: "base" });
const primeiraPosicao = (valores, ordem) => Math.min(999, ...valores.map(v => (ordem.includes(v) ? ordem.indexOf(v) : 998)));

export const ORDENS = {
  nome: { rotulo: "Nome", comparar: () => 0 },
  cient: { rotulo: "Nome científico", comparar: (a, b) => comparar(a.cient, b.cient) },
  familia: { rotulo: "Família", comparar: (a, b) => comparar(a.familia, b.familia) },
  estrato: { rotulo: "Estrato, do alto ao baixo", comparar: (a, b) => primeiraPosicao(a.estratoL, ESTRATOS) - primeiraPosicao(b.estratoL, ESTRATOS) },
  sucessao: { rotulo: "Sucessão, da curta à longa", comparar: (a, b) => primeiraPosicao(a.sucSafL, SUCESSAO) - primeiraPosicao(b.sucSafL, SUCESSAO) },
};

export const ordenar = (plantas, ordem) =>
  [...plantas].sort((a, b) => ORDENS[ordem].comparar(a, b) || comparar(a.nomeExib, b.nomeExib));
