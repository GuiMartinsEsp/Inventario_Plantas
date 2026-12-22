// O que cada botão faz. Os botões dizem a ação em data-acao; app.js encaminha para cá.
import { avisar } from "./componentes/aviso.js";
import { caminhosDaPlanta } from "./dominio/chave.js";
import { rotuloDaFonte } from "./dominio/filtros.js";
import { ETAPAS } from "./dominio/vocabulario.js";
import { estado, alternarFiltro, alternarSelecao, estaNaSelecao, limparFiltros, plantasSelecionadas } from "./estado.js";
import { esquecerPlanilha } from "./infra/armazenamento.js";
import { baixarCsv, baixarSelecao } from "./infra/exportacao.js";
import { desenharConsorcio } from "./telas/consorcio.js";
import { desenharFiltros, verTodas } from "./telas/filtros.js";
import { desenharIdentificar, escolherOpcao, recomecar, voltarPasso } from "./telas/identificar.js";
import { icone } from "./componentes/pecas.js";

const irPara = endereco => { location.hash = endereco; };
const abrirArquivo = id => document.querySelector(id).click();

const verPlantasCom = filtros => {
  limparFiltros();
  Object.entries(filtros).forEach(([grupo, valor]) => alternarFiltro(grupo, valor));
};

const focarChave = () => {
  desenharIdentificar();
  scrollTo(0, 0);
  document.querySelector("#identificar h2").focus({ preventScroll: true });
};

const marcarBotoes = p => document.querySelectorAll(`[data-acao=selecionar][data-planta="${CSS.escape(p.endereco)}"]`).forEach(b => {
  const dentro = estaNaSelecao(p);
  b.classList.toggle("dentro", dentro);
  b.setAttribute("aria-pressed", String(dentro));
  b.setAttribute("aria-label", `${dentro ? "Tirar do consórcio" : "Pôr no consórcio"}: ${p.titulo}`);
  b.innerHTML = icone(dentro ? "feito" : "somar") + (b.classList.contains("botao") ? (dentro ? "No consórcio" : "Pôr no consórcio") : "");
});

/** redesenhar.lista() refaz busca e filtros; redesenhar.dados() recarrega o catálogo. */
export const criarAcoes = redesenhar => {
  const mostrarEtapa = mudanca => { Object.assign(estado.consorcio, mudanca); desenharConsorcio(); };
  const listar = filtros => { verPlantasCom(filtros); redesenhar.lista(); irPara("#/plantas"); };
  return {
    filtrar: ({ grupo, valor }) => { alternarFiltro(grupo, valor); redesenhar.lista(); },
    limpar: () => { limparFiltros(); redesenhar.lista(); },
    "so-selecao": () => { estado.soSelecao = !estado.soSelecao; redesenhar.lista(); },
    "ver-todas": ({ grupo }) => verTodas(grupo),
    "abrir-filtros": () => { desenharFiltros(); document.querySelector("#filtros").showModal(); },
    "fechar-filtros": () => document.querySelector("#filtros").close(),
    modo: () => { estado.modo = estado.modo === "lista" ? "tabela" : "lista"; redesenhar.lista(); },
    selecionar: ({ planta }) => {
      const p = estado.catalogo.porEndereco.get(planta);
      alternarSelecao(p);
      if (estado.soSelecao) redesenhar.lista();
      marcarBotoes(p);
      redesenhar.contador();
    },
    etapa: ({ etapa }) => {
      mostrarEtapa({ etapa: Number(etapa) });
      document.querySelector(`.mapa [data-etapa="${etapa}"]`).focus({ preventScroll: true });
    },
    minhas: () => mostrarEtapa({ todas: false }),
    todas: () => mostrarEtapa({ todas: true }),
    opcoes: ({ estrato, etapa }) => listar({ estrato, sucSaf: ETAPAS[etapa].valor }),
    "filtrar-por": ({ grupo, valor }) => listar({ [grupo]: valor }),
    "filtrar-fonte": ({ fonte }) => listar({ fonte: rotuloDaFonte(estado.catalogo.refs, fonte) }),
    opcao: ({ opcao }) => { escolherOpcao(Number(opcao)); focarChave(); },
    "passo-atras": () => { voltarPasso(); focarChave(); },
    recomecar: () => { recomecar(); focarChave(); },
    "abrir-chave": ({ planta }) => {
      const p = estado.catalogo.porEndereco.get(planta);
      estado.chave = { trilha: [...caminhosDaPlanta(estado.catalogo.chave, p)[0]], familia: p.famChave };
      irPara("#/identificar");
    },
    csv: () => baixarCsv(estado.lista),
    "csv-consorcio": () => baixarCsv(plantasSelecionadas()),
    "exportar-selecao": () => baixarSelecao(estado.selecao),
    importar: () => abrirArquivo("#arquivo-planilha"),
    "importar-selecao": () => abrirArquivo("#arquivo-selecao"),
    restaurar: () => { esquecerPlanilha(); redesenhar.dados(); avisar("Dados do app restaurados."); },
  };
};
