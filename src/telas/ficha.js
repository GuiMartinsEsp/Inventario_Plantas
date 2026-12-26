// Ficha da planta. Só mostra o que existe; o que é de consulta fica recolhido no fim.
import { html, linkSeguro } from "../componentes/marcacao.js";
import { cenaDaPlanta } from "../componentes/cenas.js";
import { icone, enderecoDaFicha, botaoConsorcio, calendario } from "../componentes/pecas.js";
import { ETAPAS, AMEACAS, LETRA_DO_ESTRATO, INVASORA } from "../dominio/vocabulario.js";
import { vazio } from "../dominio/nomes.js";
import { ID_LORENZI, caminhosDaPlanta, textoDoPasso, rotuloDoPasso } from "../dominio/chave.js";
import { ESTADOS, estadosEmOrdem, faixasDeMeses } from "../dominio/fenologia.js";
import { REF_ZARC } from "../dominio/zarc.js";
import { estado, estaNaSelecao } from "../estado.js";
import { areaDoZarc, montarZarc } from "./zarc.js";

const TRECHOS_VISIVEIS = 12;

/** Troca "[3]" por um número que leva à referência. */
export const comReferencias = texto => String(texto).split(/(\[\d+\])/).map(t => {
  const id = t.match(/^\[(\d+)\]$/)?.[1];
  if (!id) return t;
  const ref = estado.catalogo.refs[id];
  return html`<a class="ref" href="#/consultar/referencias" title="${ref ? [ref.nome, ref.autores].filter(Boolean).join(", ") : `Referência ${id}`}">${id}</a>`;
});

const linha = (rotulo, valor) => {
  const texto = Array.isArray(valor) ? valor.join(", ") : valor;
  return vazio(texto) ? "" : html`<div><dt>${rotulo}</dt><dd>${comReferencias(texto)}</dd></div>`;
};
const dados = (...linhas) => (linhas.some(Boolean) ? html`<dl class="dados-ficha">${linhas}</dl>` : "");
const paragrafo = texto => (vazio(texto) ? "" : html`<p>${comReferencias(texto)}</p>`);
const secao = (titulo, ...conteudo) => (conteudo.some(Boolean) ? html`<section><h2>${titulo}</h2>${conteudo}</section>` : "");
const recolhida = (titulo, resumo, conteudo) => html`<details class="consulta"><summary><span>${titulo}</span><small>${resumo}</small></summary><div>${conteudo}</div></details>`;

const metros = v => (typeof v === "number" ? `${v.toLocaleString("pt-BR")} m` : String(v));
const espacamento = p => {
  if (vazio(p.espLinha) && vazio(p.espEntre)) return "";
  const lado = v => (vazio(v) ? "?" : metros(v));
  return `${lado(p.espLinha)} na linha, ${lado(p.espEntre)} na entrelinha`;
};

const etapas = p => (p.sucSafL.length ? html`<section class="etapas"><h2>Tempo no sistema</h2>
  <ol>${ETAPAS.map(e => html`<li class="${p.sucSafL.includes(e.valor) ? "sim" : ""}"><i></i><span>${e.curto}</span></li>`)}</ol>
  <p>${ETAPAS.filter(e => p.sucSafL.includes(e.valor)).map(e => `${e.nome} (${e.tempo})`).join(", ")}</p></section>` : "");

const principais = p => {
  const itens = [["Colheita", p.colher], ["Ciclo no SAF", p.ciclo], ["Tempo de vida", p.vida], ["Porte", p.porte?.replace(/\s*->\s*/g, " a ")], ["Renda", p.renda]].filter(([, v]) => !vazio(v));
  return itens.length ? html`<dl class="principais">${itens.map(([r, v]) => html`<div><dt>${r}</dt><dd>${comReferencias(v)}</dd></div>`)}</dl>` : "";
};

const funcoes = p => {
  const boas = p.funcL.filter(f => f !== INVASORA);
  return boas.length ? html`<ul class="funcoes">${boas.map(f => html`<li>${icone("feito")}${f}</li>`)}</ul>` : "";
};

const daTabela = p => p.tabela && secao(html`Tabela agrofloresta ${comReferencias("[12]")}`, p.tabela.map(t => dados(
  linha("Nome na tabela", t.nome), linha("Tempo de vida", t.vida), linha("Estrato", t.estrato.split("/").map(c => LETRA_DO_ESTRATO[c])),
  linha("Espaçamento", t.espac && `${t.espac} m, planta adulta`), linha("Colheita", t.colheita),
  linha("Observação", t.borda && "Plantar nas bordas da agrofloresta: porte mais baixo e precisa de pleno sol."),
)), p.estratoDaTabela && html`<p class="dica">O estrato desta planta veio desta tabela, porque a sua planilha não tinha esse dado.</p>`);

const PARTES_DA_FENOLOGIA = [["flor", "Flor"], ["fruto", "Fruto maduro"]];
const daFenologia = p => {
  if (!p.feno) return "";
  const barras = PARTES_DA_FENOLOGIA.flatMap(([parte, nome]) => {
    const [uf] = estadosEmOrdem(p.feno[parte]);
    return uf ? [calendario({ nome: `${nome}: ${ESTADOS[uf]}`, cod: p.feno[parte][uf].replaceAll("1", "2") }, ["não", "", "sim"])] : [];
  });
  const porEstado = estadosEmOrdem(p.feno.flor, p.feno.fruto).map(uf => linha(ESTADOS[uf],
    PARTES_DA_FENOLOGIA.filter(([parte]) => p.feno[parte][uf]).map(([parte, nome]) => `${nome.toLowerCase()}: ${faixasDeMeses(p.feno[parte][uf])}`).join("; ")));
  return secao(html`Floração e frutificação ${comReferencias(p.feno.refs.map(r => `[${r}]`).join(""))}`, barras,
    porEstado.length > 1 && html`<details><summary>Meses em cada estado (${porEstado.length})</summary>${dados(...porEstado)}</details>`,
    html`<p class="dica">Os meses mudam com o clima do ano e a região. Quando os livros não trazem Minas Gerais, a barra mostra o de outro lugar, escrito em cima dela.${p.feno.fruto.CEAGESP ? " A oferta na CEAGESP são os meses com mais fruta à venda no atacado, vinda de várias regiões; não é a colheita de um lugar só." : ""}</p>`);
};

const doCalendario = p => p.cal && secao(html`Época de colheita ${comReferencias("[17]")}`, p.cal.map(calendario),
  html`<p class="dica">Barra alta: maior produção. Barra baixa: menor produção. Dados da Amazônia: em Minas, os meses podem ser outros.</p>`);

const daMadeira = p => {
  if (!p.snif) return "";
  const s = p.snif;
  const link = s.taxonId && html`<p><a href="https://floradobrasil.jbrj.gov.br/FB${s.taxonId}" target="_blank" rel="noopener">Ver na Flora e Funga do Brasil</a></p>`;
  return secao("Espécie madeireira (SNIF)", dados(
    linha("Ameaça (MMA 148/2022)", AMEACAS[s.ameaca] || s.ameaca || "Não listada"), linha("Endemismo", s.endemica && "Endêmica do Brasil"), linha("Origem", s.origem),
    linha("Biomas", s.biomas), linha("Estados", s.ufs), linha("Forma de vida", s.forma.replace(/;/g, ", ")), linha("Nome no banco", s.especie),
    linha("Nome aceito", s.aceito), linha("Status do nome", s.status), linha("Nomes populares", s.vern),
  ), link);
};

const doDof = p => p.dof.length > 0 && secao("Lista DOF (IBAMA)", p.dof.map(d => dados(linha("Nome científico", d.nome), linha("Código", d.cod), linha("Nomes populares", d.nomes))));

export const listaDePassos = (chave, trilha, familia) => html`<ol class="trilha">${trilha.map(passo => html`<li><b>${rotuloDoPasso(passo)}</b>${textoDoPasso(chave, passo)}</li>`)}${familia ? html`<li class="fim">${familia}</li>` : ""}</ol>`;

export const paginasDoLorenzi = familia => {
  const { chave, materiais } = estado.catalogo;
  const paginas = chave.lorenzi?.paginas?.[familia];
  if (!paginas?.length) return html`<p class="dica">Esta família não está na chave de Souza & Lorenzi enviada, que traz só as famílias mais comuns.</p>`;
  const arquivo = linkSeguro(materiais.get(ID_LORENZI)?.arquivo);
  return html`<p>Na chave de Souza & Lorenzi: ${paginas.map(([c, pg], i) => html`${i ? ", " : ""}${arquivo ? html`<a href="${arquivo}#page=${pg}" target="_blank" rel="noopener">chave ${c}, p. ${pg}</a>` : `chave ${c}, p. ${pg}`}`)}.</p>`;
};

const ORIGEM_DA_FAMILIA = { nome: "Sua planilha não traz a família. Indiquei pelo nome popular, então confira.", true: "Família indicada pelo gênero, a partir de outra planta da lista." };

const daChave = p => {
  if (!p.famChave) return "";
  const { chave } = estado.catalogo;
  const [melhor, ...outros] = caminhosDaPlanta(chave, p);
  return recolhida("Como identificar", p.famChave, html`
    ${ORIGEM_DA_FAMILIA[p.famViaGenero] ? html`<p class="dica">${ORIGEM_DA_FAMILIA[p.famViaGenero]}</p>` : ""}
    ${melhor ? listaDePassos(chave, melhor, p.famChave) : html`<p class="dica">Esta família não está na chave do app.</p>`}
    ${outros.length ? html`<details><summary>Outros caminhos até ${p.famChave} (${outros.length})</summary>${outros.map(t => listaDePassos(chave, t, p.famChave))}</details>` : ""}
    ${paginasDoLorenzi(p.famChave)}${melhor ? html`<button type="button" class="botao" data-acao="abrir-chave" data-planta="${p.endereco}">Abrir na chave interativa</button>` : ""}`);
};

const faixasDePaginas = paginas => paginas.reduce((faixas, n) => {
  const ultima = faixas.at(-1);
  if (ultima && n === ultima[1] + 1) ultima[1] = n; else faixas.push([n, n]);
  return faixas;
}, []);

const trecho = arquivo => ([a, b]) => {
  const rotulo = a === b ? `p. ${a}` : `p. ${a} a ${b}`;
  const conteudo = b - a >= 2 ? html`<b>${rotulo}</b>` : rotulo;
  return arquivo ? html`<li><a href="${arquivo}#page=${a}" target="_blank" rel="noopener">${conteudo}</a></li>` : html`<li>${conteudo}</li>`;
};

const daBiblioteca = p => p.bib.length > 0 && recolhida("Nos seus livros", p.bib.length === 1 ? "1 material" : `${p.bib.length} materiais`, html`
  <ul class="materiais">${p.bib.map(([id, paginas]) => {
    const m = estado.catalogo.materiais.get(id);
    const faixas = faixasDePaginas(paginas);
    const resto = faixas.length - TRECHOS_VISIVEIS;
    return html`<li><strong>${m.titulo}</strong>${m.autores ? html`<span>${m.autores}</span>` : ""}<ul>${faixas.slice(0, TRECHOS_VISIVEIS).map(trecho(linkSeguro(m.arquivo)))}${resto > 0 ? html`<li>e mais ${resto}</li>` : ""}</ul></li>`;
  })}</ul><p class="dica">Páginas onde o nome da planta aparece. Em negrito, trechos de 3 páginas ou mais, que costumam ser a parte dedicada a ela.</p>`);

export const itemDeReferencia = id => {
  const r = estado.catalogo.refs[id];
  if (!r) return html`<b>${id}</b> Referência não cadastrada`;
  const link = linkSeguro(r.link);
  return html`<b>${id}</b> ${[r.nome, r.autores, r.ano].filter(Boolean).join(". ")}${link ? html` <a href="${link}" target="_blank" rel="noopener">Abrir</a>` : ""}`;
};

const dasFontes = p => p.fonteL.length > 0 && recolhida("Fontes", String(p.fonteL.length), html`<ul class="referencias">${p.fonteL.map(id => html`<li>${itemDeReferencia(id)}</li>`)}</ul>`);

const semDadosAgroflorestais = p => !p.estratoL.length && !p.sucSafL.length && html`<p class="falta">Ainda sem estrato e sucessão. Preencha essas colunas na planilha para usar esta planta no consórcio.</p>`;

const vizinhas = p => {
  const i = estado.lista.indexOf(p);
  const link = (q, nome, rotulo) => (q ? html`<a href="${enderecoDaFicha(q)}" data-troca aria-label="${rotulo}: ${q.titulo}">${icone(nome)}</a>` : "");
  return i < 0 ? "" : html`<nav aria-label="Outras plantas da lista">${link(estado.lista[i - 1], "voltar", "Anterior")}${link(estado.lista[i + 1], "avancar", "Próxima")}</nav>`;
};

const cabecalho = p => html`<header class="capa"><div class="barra-ficha"><a class="volta" href="#/plantas" data-acao="voltar">${icone("voltar")}Plantas</a>${vizinhas(p)}</div>
  ${cenaDaPlanta(p)}<div class="nomes"><h1 tabindex="-1">${p.titulo}</h1>${vazio(p.cient) ? "" : html`<p class="cientifico">${p.cient}</p>`}
  <p class="resumo">${[p.famChave || p.familia, p.tipoL.join(" e "), p.origemL.join(", ")].filter(Boolean).join(", ")}</p>
  ${p.outrosNomes.length ? html`<p class="resumo">Também chamada de ${p.outrosNomes.join(", ")}</p>` : ""}${botaoConsorcio(p, estaNaSelecao(p), true)}</div></header>`;

export const desenharFicha = p => {
  const invasora = p.invasora && html`<p class="falta">Invasora de alto impacto. Confira antes de plantar.</p>`;
  document.querySelector("#ficha").innerHTML = html`<article>${cabecalho(p)}<div class="corpo-ficha">
    ${invasora}${semDadosAgroflorestais(p)}${etapas(p)}${principais(p)}
    ${secao("Funções no sistema", funcoes(p), dados(linha("Sistema", p.sistemaL), linha("Sucessão ecológica", p.sucEcoL), linha("Biomassa", p.funcaoL)))}
    ${secao("Usos", paragrafo(p.usosL.join(", ")), paragrafo(p.usosDet))}
    ${secao("Plantio e manejo", dados(linha("Plantio", p.plantio), linha("Semente", p.semente), linha("Espaçamento em monocultivo", espacamento(p)), linha("Poda", p.poda), linha("Manejo", p.manejo)))}
    ${p.zarcL.length ? secao(html`Quando plantar em Minas Gerais ${comReferencias(`[${REF_ZARC}]`)}`, areaDoZarc) : ""}
    ${daFenologia(p)}${doCalendario(p)}${secao("Observações", paragrafo(p.obs))}
    ${(p.notas || []).map(n => secao(html`${n.titulo.replace(/^[^\p{L}]+/u, "")} ${comReferencias(`[${n.ref}]`)}`, dados(...n.itens.map(([r, t]) => linha(r, t)))))}
    ${secao("Origem e ambiente", dados(linha("Origem", p.origem), linha("Condições de origem", p.condOrigem), linha("Biomas", p.snif && p.soSnif ? "" : p.biomasL)))}
    ${secao("Botânica", dados(linha("Folhas", p.folhas), linha("Flores", p.flores), linha("Frutos", p.frutos), linha("Florescimento", p.florescimento)))}
    ${daTabela(p)}${daMadeira(p)}${doDof(p)}${secao("Outros dados", dados(...p.extras.map(([r, v]) => linha(r, v))))}
    ${secao("Propriedades que utilizam", dados(linha("Propriedades", p.propL)))}
    <div class="consultas">${daChave(p)}${daBiblioteca(p)}${dasFontes(p)}</div></div></article>`;
  montarZarc(p);
};
