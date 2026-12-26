// Cruza a planilha com as outras fontes: SNIF, tabela de agrofloresta, calendário,
// ornamentais, notas, DOF e biblioteca. Cada função recebe o catálogo e o completa.
import { vazio, normalizar, maiuscula, partes, nomePopular, binomio, infraespecie, separarCientificos, nomesDaPlanta, temBinomio } from "./nomes.js";
import { AMEACAS, ORIGENS_SNIF, LETRA_DO_ESTRATO, MESES } from "./vocabulario.js";
import { plantaVazia, textoDeBusca } from "./planta.js";
import { somarFenologia, estadosEmOrdem, mesesMarcados, mesesDoTexto } from "./fenologia.js";

const REF_TABELA = 12;
const REF_CALENDARIO = 17;
const REF_ORNAMENTAIS = 38;

const APELIDOS = {
  "acai do amazonas": "acai", "acai do para": "acai", "castanha da amazonia": "castanheira", jaca: "jaqueira",
  "pupunha fruto": "pupunha", "pupunha palmito": "pupunha", biriba: "beriba", nespera: "nespereira",
  rambutan: "rambutao", mutambo: "mutamba", guapiruvu: "guapuruvu", cajamanga: "caja manga",
  "noz macadamica": "macadamia", coco: "coco da praia",
};
/** Nomes genéricos demais para casar pelo começo ("canela" não é "canela-imbuia"). */
const SO_NOME_EXATO = new Set(["canela", "cedro", "amora"]);

const citar = (p, ref) => { if (!p.fonteL.includes(ref)) p.fonteL.push(ref); };
const semRepetir = lista => [...new Set(lista)];

const acharPorNome = (plantas, nome) => {
  const simples = nomePopular(nome);
  const alvo = APELIDOS[simples] || simples;
  const exatas = plantas.filter(p => nomesDaPlanta(p).includes(alvo));
  if (exatas.length || SO_NOME_EXATO.has(alvo)) return exatas;
  return plantas.filter(p => nomesDaPlanta(p).some(n => n.startsWith(`${alvo} `)));
};

const criarPeloNome = (plantas, nome, ref) => {
  const exibido = maiuscula(nome);
  const p = plantaVazia({ id: 200000 + plantas.length, nome: exibido, nomeExib: exibido, fonteL: [ref], soBib: true, busca: normalizar(nome) });
  plantas.push(p);
  return p;
};

const acharOuCriar = (plantas, nome, ref, nomeNovo = nome) => {
  const achadas = acharPorNome(plantas, nome);
  return achadas.length ? achadas : [criarPeloNome(plantas, nomeNovo, ref)];
};

/* ---------- SNIF: espécies madeireiras ---------- */
const COLUNAS_SNIF = {
  especie: "especie", taxon: "taxonid", aceito: "nome aceito", familia: "familia", ameaca: "mma", forma: "forma de vida",
  status: "taxonomicstatus", vern: "vernacular", uf: "uf", endemismo: "endemismo", origem: "origem", bioma: "bioma",
};
const STATUS = { Accepted: "Aceito", Synonym: "Sinônimo" };

const lerSnif = ([cabecalho, ...linhas]) => {
  const titulos = cabecalho.map(normalizar);
  const posicao = Object.fromEntries(Object.entries(COLUNAS_SNIF).map(([k, t]) => [k, titulos.findIndex(h => h.includes(t))]));
  return linhas.map((linha, i) => {
    const ler = k => (posicao[k] >= 0 ? String(linha[posicao[k]] ?? "").trim() : "");
    return {
      ordem: i, especie: ler("especie"), taxonId: ler("taxon"), aceito: ler("aceito"), familia: ler("familia"),
      ameaca: ler("ameaca"), forma: ler("forma").replace(/^NA$/, ""), status: STATUS[ler("status")] || ler("status"),
      vern: partes(ler("vern")).map(v => v.replace(/\s+/g, " ")),
      ufs: ler("uf").split(/[;,]/).map(x => x.trim()).filter(Boolean),
      endemica: /endemica/i.test(normalizar(ler("endemismo"))),
      origem: ORIGENS_SNIF[ler("origem")] || ler("origem"), biomas: partes(ler("bioma")),
    };
  }).filter(s => s.especie);
};

const plantaDoSnif = s => {
  const nome = s.vern[0] ? maiuscula(s.vern[0]) : s.especie.split(/\s+/).slice(0, 2).join(" ");
  const nativa = /^Nativa/.test(s.origem);
  return plantaVazia({
    id: 100000 + s.ordem, nome, nomeExib: nome, cient: s.especie, familia: s.familia, tipoL: partes(s.forma),
    origemL: s.origem ? [s.origem] : [], origemGrupo: nativa ? "Nativa" : s.origem ? "Exótica" : "",
    biomasL: [...s.biomas], origem: s.origem, biomas: s.biomas.join(", "), tipo: s.forma.replace(/;/g, ","), soSnif: true,
  });
};

export const juntarSnif = ({ plantas, refs }, linhas) => {
  if (!linhas || linhas.length < 2) return;
  refs.SNIF = {
    nome: "Espécies madeireiras, dados abertos do SNIF (fonte: LPF/SFB), nomes conferidos na Flora e Funga do Brasil",
    autores: "Serviço Florestal Brasileiro / Laboratório de Produtos Florestais", ano: 2025, link: "https://snif.florestal.gov.br",
  };
  const porBinomio = new Map();
  plantas.forEach(p => separarCientificos(p.cient).forEach(parte => {
    const b = binomio(parte);
    if (b && !porBinomio.has(b)) porBinomio.set(b, p);
  }));
  const mesmaEspecie = nome => {
    const p = porBinomio.get(binomio(nome));
    if (!p) return null;
    const infra = infraespecie(nome);
    return !infra || normalizar(p.cient).includes(infra) ? p : null;
  };
  lerSnif(linhas).forEach(s => {
    let p = mesmaEspecie(s.especie) || mesmaEspecie(s.aceito);
    if (!p) {
      p = plantaDoSnif(s);
      plantas.push(p);
    }
    p.snif = s;
    if (!p.usosL.includes("Madeira")) p.usosL.push("Madeira");
    citar(p, "SNIF");
    p.ameacaL = [s.ameaca ? AMEACAS[s.ameaca] || s.ameaca : "Não listada"];
    p.busca = textoDeBusca(p, s.aceito, s.vern.join(" "));
  });
};

/* ---------- Tabela de tempo de vida e estrato ---------- */
export const juntarTabela = ({ plantas }, linhas = []) => linhas.forEach(t => {
  const estratos = t.estrato.split("/").map(c => LETRA_DO_ESTRATO[c]).filter(Boolean);
  acharOuCriar(plantas, t.nome, REF_TABELA).forEach(p => {
    (p.tabela ||= []).push(t);
    if (!p.estratoL.length) {
      p.estratoL = [...estratos];
      p.estratoDaTabela = true;
    }
    citar(p, REF_TABELA);
    p.vidaTabL = semRepetir([...(p.vidaTabL || []), t.vida]);
  });
});

/* ---------- Calendário de frutificação ---------- */
export const juntarCalendario = ({ plantas }, linhas = []) => linhas.forEach(([nome, cod]) => {
  acharOuCriar(plantas, nome, REF_CALENDARIO, nome.replace(/-(fruto|palmito)$/, "")).forEach(p => {
    (p.cal ||= []).push({ nome, cod });
    citar(p, REF_CALENDARIO);
    p.mesesL = semRepetir([...(p.mesesL || []), ...MESES.filter((_, i) => cod[i] !== "0")]);
  });
});

/* ---------- Ornamentais ---------- */
const criarOrnamental = (plantas, o) => {
  const p = criarPeloNome(plantas, o.nome, REF_ORNAMENTAIS);
  return Object.assign(p, {
    cient: o.cient, familia: o.familia, tipoL: semRepetir([o.tipo, "Ornamental"].filter(Boolean)), usosL: ["Ornamental"],
    origem: o.origem, plantio: o.cultivo, obs: o.obs, busca: normalizar([o.nome, o.cient, o.familia, "ornamental"].join(" ")),
  });
};

export const juntarOrnamentais = ({ plantas }, lista = []) => lista.forEach(o => {
  const b = binomio(o.cient);
  let achadas = b && !/ (spp|sp|varios)$/.test(b) ? plantas.filter(p => temBinomio(p, b)) : [];
  if (!achadas.length) achadas = plantas.filter(p => nomesDaPlanta(p).includes(nomePopular(o.nome)));
  if (!achadas.length) achadas = [criarOrnamental(plantas, o)];
  achadas.forEach(p => {
    citar(p, REF_ORNAMENTAIS);
    if (!p.usosL.includes("Ornamental")) p.usosL.push("Ornamental");
  });
});

/* ---------- Espécies dos livros do Cerrado ---------- */
// Os nomes populares se repetem muito entre espécies, então os livros são procurados só pelo científico.
export const juntarCerrado = ({ plantas }, lista = []) => lista.forEach(e => {
  if (separarCientificos(e.cient).some(c => plantas.some(p => temBinomio(p, binomio(c))))) return;
  Object.assign(criarPeloNome(plantas, e.nome, e.ref), {
    cient: e.cient, familia: e.familia, tipoL: partes(e.tipo), usosL: partes(e.uso), origem: "Nativa (Brasil)", origemL: ["Nativa (Brasil)"],
    origemGrupo: "Nativa", biomasL: ["Cerrado"], zarcL: [], soCientifico: true, estratoL: partes(e.estrato),
    sucSaf: e.sucSaf, sucSafL: partes(e.sucSaf), sucEco: e.sucEco, sucEcoL: partes(e.sucEco), colher: e.colher, busca: normalizar([e.nome, e.cient, e.familia, e.tipo, e.uso, "cerrado"].join(" ")),
  });
});

/** Registro de livro → plantas da lista. `nome` serve às que a planilha traz sem nome científico. */
const plantasDoRegistro = (plantas, { cient, nome }) => {
  const b = binomio(cient);
  return plantas.filter(b ? p => temBinomio(p, b) : p => vazio(p.cient) && nomesDaPlanta(p).includes(nome));
};

/* ---------- Floração e frutificação ---------- */
export const juntarFenologia = ({ plantas, refs }, { plantas: registros, sites } = { plantas: [], sites: [] }) => {
  sites.forEach(({ id, ...site }) => { refs[id] = site; });
  registros.forEach(r => plantasDoRegistro(plantas, r).forEach(p => {
    if (r.exceto && infraespecie(p.cient) === r.exceto) return;
    p.feno = somarFenologia(p.feno, r);
    citar(p, r.ref);
  }));
  plantas.forEach(p => {
    const maisPerto = parte => p.feno?.[parte][estadosEmOrdem(p.feno[parte])[0]];
    p.floracaoL = mesesMarcados(maisPerto("flor") || mesesDoTexto(p.florescimento));
    if (maisPerto("fruto")) p.mesesL = mesesMarcados(maisPerto("fruto")); // no lugar do calendário, que é da Amazônia
  });
};

/* ---------- Notas por espécie ---------- */
export const juntarNotas = ({ plantas }, lista = []) => lista.forEach(nota => {
  plantasDoRegistro(plantas, nota).forEach(p => {
    (p.notas ||= []).push(nota);
    [nota.ref, ...[...JSON.stringify(nota.itens).matchAll(/\[(\d+)\]/g)].map(m => Number(m[1]))].forEach(ref => citar(p, ref));
    p.busca += ` ${normalizar((nota.nomes || []).join(" "))}`;
  });
});

/* ---------- Lista DOF (IBAMA) ---------- */
const mesmaVariedade = (a, b) => !a || !b || a === b;

export const juntarDof = (catalogo, linhas = []) => {
  const { plantas, refs } = catalogo;
  catalogo.dof = linhas.map(([cod, nome, nomes]) => ({ cod, nome, nomes: nomes ? nomes.split("|") : [], plantas: [] }));
  plantas.forEach(p => { p.dof = []; });
  if (!linhas.length) return;
  refs.DOF = {
    nome: "Lista de espécies do DOF, Documento de Origem Florestal (Sinaflor), versão de 08/05/2024", autores: "IBAMA", ano: 2024,
    link: "https://www.gov.br/ibama/pt-br/assuntos/biodiversidade/flora-e-madeira",
  };
  const porBinomio = agrupar(catalogo.dof, d => binomio(d.nome));
  porBinomio.delete("");
  plantas.forEach(p => {
    const nomes = [...separarCientificos(p.cient), p.snif?.aceito].filter(Boolean);
    const achadas = nomes.flatMap(n => (porBinomio.get(binomio(n)) || []).filter(d => mesmaVariedade(infraespecie(n), infraespecie(d.nome))));
    p.dof = semRepetir(achadas);
    p.dofL = [p.dof.length ? "Consta na lista DOF" : "Não consta na lista DOF"];
    if (!p.dof.length) return;
    citar(p, "DOF");
    p.dof.forEach(d => d.plantas.push(p));
    p.busca += ` | ${normalizar(p.dof.map(d => d.nomes.join(" ")).join(" "))}`;
  });
};

const agrupar = (lista, chaveDe) => {
  const grupos = new Map();
  lista.forEach(x => {
    const k = chaveDe(x);
    if (!grupos.has(k)) grupos.set(k, []);
    grupos.get(k).push(x);
  });
  return grupos;
};

/* ---------- Biblioteca de livros e circulares ---------- */
export const tituloCurto = m => m.titulo.replace(/\s*[—(].*$/, "").slice(0, 48);

const termosDaPlanta = p => {
  const cientificos = [p.cient, p.snif?.especie, p.snif?.aceito].flatMap(separarCientificos).map(binomio);
  return semRepetir([...(p.soCientifico ? [] : nomesDaPlanta(p)), ...cientificos.filter(b => b && !/ (sp|spp|var|x)$/.test(b))]);
};

export const juntarBiblioteca = ({ plantas, refs, materiais }, bib) => {
  if (!bib?.materiais) return;
  (bib.sites || []).forEach(({ id, ...site }) => { refs[id] = site; });
  bib.materiais.forEach(m => {
    const ref = refs[m.id] || {};
    refs[m.id] = { ...ref, nome: ref.nome || m.titulo, autores: ref.autores || m.autores, ano: ref.ano || m.ano, arquivo: m.arquivo };
    materiais.set(m.id, { ...m, plantas: 0 });
  });
  plantas.forEach(p => {
    const paginas = new Map();
    termosDaPlanta(p).forEach(t => (bib.indice[t] || []).forEach(([id, pgs]) => {
      paginas.set(id, new Set([...(paginas.get(id) || []), ...pgs]));
    }));
    p.bib = [...paginas].map(([id, pgs]) => [id, [...pgs].sort((a, b) => a - b)]).sort((a, b) => b[1].length - a[1].length);
    p.bibL = p.bib.map(([id]) => (materiais.has(id) ? tituloCurto(materiais.get(id)) : `[${id}]`));
    p.bib.forEach(([id]) => { if (materiais.has(id)) materiais.get(id).plantas++; });
  });
};
