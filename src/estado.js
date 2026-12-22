// Estado do app num lugar só. As telas leem daqui; app.js muda e manda redesenhar.
import { criarCatalogo, chaveDaSelecao } from "./dominio/catalogo.js";
import { criarGrupos, filtrar, ordenar } from "./dominio/filtros.js";
import { lerSelecao, salvarSelecao } from "./infra/armazenamento.js";

export const estado = {
  catalogo: null, grupos: [], lista: [],
  busca: "", filtros: {}, soSelecao: false, ordem: "nome", modo: "lista",
  selecao: lerSelecao(),
  consorcio: { etapa: null, todas: false },
  chave: { trilha: [], familia: null },
  buscaDof: "",
};

export const carregarCatalogo = (dados, dof) => {
  estado.catalogo = criarCatalogo(dados, dof);
  estado.grupos = criarGrupos(estado.catalogo);
};

export const atualizarLista = () => {
  estado.lista = ordenar(filtrar(estado.catalogo.plantas, estado.grupos, estado), estado.ordem);
};

export const estaNaSelecao = p => estado.selecao.has(chaveDaSelecao(p));
export const plantasSelecionadas = () => estado.catalogo.plantas.filter(estaNaSelecao);

export const alternarSelecao = p => {
  const chave = chaveDaSelecao(p);
  if (!estado.selecao.delete(chave)) estado.selecao.add(chave);
  salvarSelecao(estado.selecao);
};

export const alternarFiltro = (grupo, valor) => {
  const marcados = (estado.filtros[grupo] ||= new Set());
  if (!marcados.delete(valor)) marcados.add(valor);
};

export const limparFiltros = () => Object.assign(estado, { filtros: {}, busca: "", soSelecao: false });
export const quantosFiltros = () => Object.values(estado.filtros).reduce((n, s) => n + s.size, 0) + (estado.soSelecao ? 1 : 0);
