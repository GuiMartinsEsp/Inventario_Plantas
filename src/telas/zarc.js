// Seção da ficha com as janelas de plantio do ZARC para o município escolhido.
import { html } from "../componentes/marcacao.js";
import { MESES } from "../dominio/vocabulario.js";
import { normalizar } from "../dominio/nomes.js";
import { arquivoDaCultura, janelas, linhasDoMunicipio, nomeDaCultura } from "../dominio/zarc.js";
import { lerMunicipio, salvarMunicipio } from "../infra/armazenamento.js";
import { buscarZarc } from "../infra/dados.js";

export const areaDoZarc = html`<div class="zarc"><p class="dica">Abrindo o zoneamento…</p></div>`;

const linhaDeSolo = ({ solos, padrao }) => {
  const nome = solos.length > 2 ? `${solos[0]} a ${solos.at(-1)}` : solos.join(" e ");
  return html`<li><p><span>${nome}</span><b>${janelas(padrao).join(", ") || "não indicado"}</b></p>
    <div class="risco" aria-hidden="true">${[...padrao].map(r => html`<i class="r${r === "." ? 0 : r}"></i>`)}</div></li>`;
};

const cultura = (nome, grupos) => html`<h3>${nomeDaCultura(nome)}</h3>${grupos.length
  ? grupos.map(g => html`<h4>${g.manejo}</h4><ul>${g.linhas.map(linhaDeSolo)}</ul>`)
  : html`<p>O ZARC não indica plantio neste município.</p>`}${grupos.length ? html`<div class="meses" aria-hidden="true">${MESES.map(m => html`<span>${m[0]}</span>`)}</div>` : ""}`;

const legenda = html`<ul class="legenda"><li><i class="r2"></i>20% de risco</li><li><i class="r3"></i>30%</li><li><i class="r4"></i>40%</li></ul>
  <p class="dica">Cada barra vale cerca de 10 dias e mostra o menor risco entre os ciclos de cultivares. AD1 a AD6 é a água que o solo guarda: AD1 guarda menos. Anuais: safra 2026/2027.</p>`;

const resultado = async (culturas, indice) => {
  const dados = await Promise.all(culturas.map(c => buscarZarc(arquivoDaCultura(c))));
  return html`${culturas.map((c, i) => cultura(c, linhasDoMunicipio(dados[i], indice)))}${legenda}`;
};

const semDados = html`<p class="dica">Não consegui abrir o zoneamento. Ele precisa de internet na primeira vez e só funciona no app publicado.</p>`;

export const montarZarc = async p => {
  const area = document.querySelector("#ficha .zarc");
  if (!area) return;
  try {
    const { mun: municipios } = await buscarZarc("municipios");
    const salvo = municipios.find(([geocodigo]) => geocodigo === lerMunicipio());
    area.innerHTML = html`<label class="campo" for="municipio">Município<input id="municipio" list="municipios" autocomplete="off" placeholder="Digite o nome" value="${salvo?.[1] ?? ""}"></label>
      <datalist id="municipios">${municipios.map(([, nome]) => html`<option value="${nome}"></option>`)}</datalist><div class="janelas" aria-live="polite"></div>`;
    const campo = area.querySelector("input");
    const saida = area.querySelector(".janelas");
    let mostrado = null;
    const mostrar = async () => {
      const indice = municipios.findIndex(([, nome]) => normalizar(nome) === normalizar(campo.value.trim()));
      if (indice < 0 || indice === mostrado) return;
      mostrado = indice;
      salvarMunicipio(municipios[indice][0]);
      const conteudo = await resultado(p.zarcL, indice).catch(() => { mostrado = null; return semDados; });
      if (mostrado === indice || mostrado === null) saida.innerHTML = conteudo;
    };
    campo.addEventListener("input", mostrar);
    await mostrar();
  } catch {
    area.innerHTML = semDados;
  }
};
