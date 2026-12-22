// Tela Identificar: chave dicotômica passo a passo.
import { html } from "../componentes/marcacao.js";
import { enderecoDaFicha, icone, plural } from "../componentes/pecas.js";
import { destinoFamilia, rotuloDoPasso } from "../dominio/chave.js";
import { estado } from "../estado.js";
import { listaDePassos, paginasDoLorenzi } from "./ficha.js";

const passoAtual = () => {
  const { trilha } = estado.chave;
  if (!trilha.length) return 1;
  const [n, opcao] = trilha.at(-1);
  return estado.catalogo.chave.passos[n][opcao][1];
};

export const escolherOpcao = opcao => {
  const n = passoAtual();
  estado.chave.trilha.push([Number(n), opcao]);
  estado.chave.familia = destinoFamilia(estado.catalogo.chave.passos[n][opcao][1]);
};
export const voltarPasso = () => { estado.chave.trilha.pop(); estado.chave.familia = null; };
export const recomecar = () => { estado.chave = { trilha: [], familia: null }; };

const pergunta = n => html`<h1 tabindex="-1">Qual descreve a sua planta?</h1><div class="escolhas">${estado.catalogo.chave.passos[n].map(([texto], i) => html`
  <button type="button" data-acao="opcao" data-opcao="${i}"><b>${rotuloDoPasso([n, i])}</b><span>${texto}</span>${icone("avancar")}</button>`)}</div>`;

const resultado = familia => {
  const plantas = estado.catalogo.plantas.filter(p => p.famChave === familia);
  return html`<h1 tabindex="-1">${familia}</h1><p>${plural(plantas.length, "planta da sua lista é desta família", "plantas da sua lista são desta família")}.</p>
    <ul class="nomes-plantas">${plantas.map(p => html`<li><a href="${enderecoDaFicha(p)}">${p.titulo}${p.cient ? html` <em>${p.cient}</em>` : ""}</a></li>`)}</ul>${paginasDoLorenzi(familia)}`;
};

export const desenharIdentificar = () => {
  const { trilha, familia } = estado.chave;
  document.querySelector("#identificar").innerHTML = html`<div class="pergunta">${familia ? resultado(familia) : pergunta(passoAtual())}
    ${trilha.length ? html`<p class="acoes"><button type="button" class="botao" data-acao="passo-atras">${icone("voltar")}Voltar um passo</button><button type="button" class="botao" data-acao="recomecar">Recomeçar</button></p>` : ""}</div>
    <aside><h2>${trilha.length ? "Caminho até aqui" : "Como funciona"}</h2>${trilha.length ? listaDePassos(estado.catalogo.chave, trilha, familia)
      : html`<p>A cada passo, escolha entre duas ou mais descrições até chegar à família. A chave foi feita para as famílias da sua lista. No fim, confira na chave de Souza & Lorenzi.</p>`}</aside>`;
};
