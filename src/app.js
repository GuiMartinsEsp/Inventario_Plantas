// Ponto de partida: carrega os dados, cuida do endereço (#/...) e encaminha os toques.
import { criarAcoes } from "./acoes.js";
import { avisar } from "./componentes/aviso.js";
import { icone } from "./componentes/pecas.js";
import { instalarSilhuetas } from "./componentes/silhuetas.js";
import { estado, atualizarLista, carregarCatalogo } from "./estado.js";
import { lerPlanilhaSalva, salvarPlanilha, salvarSelecao } from "./infra/armazenamento.js";
import { buscarCatalogo, buscarDof } from "./infra/dados.js";
import { lerArquivoDeSelecao } from "./infra/exportacao.js";
import { registrarOffline } from "./infra/offline.js";
import { lerPlanilha } from "./infra/planilha.js";
import { desenharConsorcio } from "./telas/consorcio.js";
import { desenharConsultar, redesenharDof } from "./telas/consultar.js";
import { desenharFicha } from "./telas/ficha.js";
import { desenharFiltros, prepararFiltros } from "./telas/filtros.js";
import { desenharIdentificar } from "./telas/identificar.js";
import { desenharEstratos, desenharLista, marcarAberta, prepararLista } from "./telas/plantas.js";

const $ = seletor => document.querySelector(seletor);
const telaLarga = matchMedia("(min-width: 1000px)");
const originais = { catalogo: null, dof: [] };
const rolagens = {};
let telaAtual = null;
let veioDaLista = false;

/* ---------- endereço ---------- */
const lerEndereco = () => {
  const [, tela = "plantas", parte = ""] = decodeURIComponent(location.hash).split("/");
  return { tela, parte };
};

const mostrarFicha = p => {
  if (!p) return;
  desenharFicha(p);
  marcarAberta(p);
  $("#ficha").scrollTop = 0;
};

const TELAS = {
  plantas: () => { if (telaLarga.matches && estado.modo === "lista") mostrarFicha(estado.lista[0]); },
  planta: endereco => {
    const p = estado.catalogo.porEndereco.get(endereco);
    if (!p) return location.replace("#/plantas");
    return mostrarFicha(p);
  },
  consorcio: desenharConsorcio,
  identificar: desenharIdentificar,
  consultar: desenharConsultar,
};

const mostrarTela = () => {
  const { tela, parte } = lerEndereco();
  const nome = TELAS[tela] ? tela : "plantas";
  const mudou = nome !== telaAtual;
  if (mudou) rolagens[telaAtual] = scrollY;
  veioDaLista = nome === "planta" && (telaAtual === "plantas" || (veioDaLista && !mudou));
  document.body.dataset.tela = nome;
  TELAS[nome](parte);
  const secao = nome === "planta" ? "plantas" : nome;
  document.querySelectorAll("#menu a").forEach(a => (a.dataset.tela === secao ? a.setAttribute("aria-current", "page") : a.removeAttribute("aria-current")));
  scrollTo(0, nome === "plantas" && mudou ? rolagens.plantas || 0 : 0);
  if (nome === "planta" && !telaLarga.matches) $("#ficha h1").focus({ preventScroll: true });
  telaAtual = nome;
};

/* ---------- redesenho ---------- */
const redesenhar = {
  lista: () => {
    atualizarLista();
    desenharEstratos();
    desenharLista();
    if ($("#busca").value !== estado.busca) $("#busca").value = estado.busca;
    if ($("#filtros").open) desenharFiltros();
    if (telaAtual === "plantas") TELAS.plantas();
    if (telaAtual === "planta") marcarAberta(estado.catalogo.porEndereco.get(lerEndereco().parte));
  },
  contador: () => { $("#n-consorcio").textContent = estado.selecao.size || ""; },
  dados: () => {
    carregarCatalogo({ ...originais.catalogo, ...lerPlanilhaSalva() }, originais.dof);
    redesenhar.lista();
    redesenhar.contador();
    mostrarTela();
  },
};

/** A lista DOF é grande: entra depois que a tela já apareceu, sem mexer na rolagem. */
const juntarDofDepois = async () => {
  originais.dof = await buscarDof();
  carregarCatalogo({ ...originais.catalogo, ...lerPlanilhaSalva() }, originais.dof);
  atualizarLista();
  if ($("#filtros").open) desenharFiltros();
  const { tela, parte } = lerEndereco();
  if (tela === "consultar") desenharConsultar(parte);
  if (tela === "planta" && !$("#ficha details[open]")) desenharFicha(estado.catalogo.porEndereco.get(parte));
};

/* ---------- toques e teclado ---------- */
const acoes = criarAcoes(redesenhar);

const aoClicar = e => {
  const alvo = e.target.closest("[data-acao]");
  if (alvo?.dataset.acao === "voltar") {
    if (!veioDaLista) return;
    e.preventDefault();
    history.back();
    return;
  }
  if (alvo) {
    const { grupo, valor } = alvo.dataset;
    const area = alvo.closest("#filtros-corpo, #estratos")?.id;
    acoes[alvo.dataset.acao](alvo.dataset);
    if (area && valor) document.querySelector(`#${area} [data-grupo="${grupo}"][data-valor="${CSS.escape(valor)}"]`)?.focus({ preventScroll: true });
    return;
  }
  if (e.target === $("#filtros")) return $("#filtros").close();
  const vizinha = e.target.closest("a[data-troca]");
  if (!vizinha) return;
  e.preventDefault();
  location.replace(vizinha.getAttribute("href"));
};

const adiar = (fazer, ms) => {
  let relogio;
  return (...args) => { clearTimeout(relogio); relogio = setTimeout(() => fazer(...args), ms); };
};

const aoTeclar = e => {
  if (telaAtual !== "planta" || $("#filtros").open || e.target.matches("input, select")) return;
  const rotulo = { ArrowLeft: "Anterior", ArrowRight: "Próxima" }[e.key];
  if (rotulo) $(`#ficha a[aria-label^="${rotulo}"]`)?.click();
  if (e.key === "Escape") $("#ficha .volta").click();
};

const receberArquivo = (id, ler) => $(id).addEventListener("change", async e => {
  const [arquivo] = e.target.files;
  e.target.value = "";
  if (!arquivo) return;
  try {
    await ler(arquivo);
  } catch (erro) {
    avisar(`Não foi possível ler: ${erro.message}`);
  }
});

const ligarEventos = () => {
  document.addEventListener("click", aoClicar);
  document.addEventListener("keydown", aoTeclar);
  window.addEventListener("hashchange", mostrarTela);
  telaLarga.addEventListener("change", mostrarTela);
  $("#busca").addEventListener("input", adiar(e => { estado.busca = e.target.value; redesenhar.lista(); }, 150));
  $("#ordem").addEventListener("change", e => { estado.ordem = e.target.value; redesenhar.lista(); });
  document.addEventListener("input", adiar(e => {
    if (e.target.id !== "busca-dof") return;
    estado.buscaDof = e.target.value;
    redesenharDof();
  }, 200));
  receberArquivo("#arquivo-planilha", async arquivo => {
    avisar("Lendo planilha…");
    const lida = await lerPlanilha(arquivo);
    salvarPlanilha({ ...lida, refs: lida.refs || originais.catalogo.refs });
    estado.filtros = {};
    redesenhar.dados();
    avisar(`Planilha atualizada: ${estado.catalogo.plantas.length} plantas.`);
  });
  receberArquivo("#arquivo-selecao", async arquivo => {
    (await lerArquivoDeSelecao(arquivo)).forEach(chave => estado.selecao.add(chave));
    salvarSelecao(estado.selecao);
    redesenhar.dados();
    avisar("Consórcio importado.");
  });
};

const iniciar = async () => {
  document.querySelectorAll("[data-icone]").forEach(el => el.insertAdjacentHTML("afterbegin", icone(el.dataset.icone)));
  instalarSilhuetas();
  try {
    originais.catalogo = await buscarCatalogo();
  } catch {
    $("#lista").innerHTML = `<p class="vazia">Não consegui abrir os dados. Confira a internet e abra o app de novo.</p>`;
    return;
  }
  prepararLista();
  prepararFiltros();
  ligarEventos();
  redesenhar.dados();
  juntarDofDepois().catch(() => avisar("A lista DOF não carregou. O resto do app funciona."));
};

history.scrollRestoration = "manual";
iniciar();
registrarOffline();
