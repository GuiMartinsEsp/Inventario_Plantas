// Monta o catálogo completo a partir dos dados brutos.
import { vazio, normalizar, partes } from "./nomes.js";
import { lerPlantas } from "./planta.js";
import { criarChave, juntarChave } from "./chave.js";
import { juntarZarc } from "./zarc.js";
import { juntarSnif, juntarTabela, juntarCalendario, juntarOrnamentais, juntarCerrado, juntarFenologia, juntarNotas, juntarDof, juntarBiblioteca } from "./fontes.js";

const lerReferencias = linhas => Object.fromEntries(
  linhas.slice(1).filter(l => !vazio(l[0])).map(([id, nome, autores, ano, link]) => [Number(id), { nome, autores, ano, link }]),
);

const baseDe = p => {
  if (p.soBib) return "Só nos livros e tabelas";
  if (!p.snif) return "Só na planilha";
  return p.soSnif ? "Só no banco SNIF" : "Planilha + SNIF";
};

const dividirNome = p => {
  const [titulo, ...outros] = partes(p.nomeExib);
  p.titulo = titulo || p.nomeExib;
  p.outrosNomes = outros;
};

/** Endereço da ficha (#/planta/abacate-persea-americana), estável entre versões da planilha. */
const darEnderecos = plantas => {
  const usados = new Map();
  plantas.forEach(p => {
    const cientifico = String(p.cient || "").split(/\s+/).slice(0, 2).join(" ");
    const base = normalizar(`${p.titulo} ${cientifico}`).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const n = (usados.get(base) || 0) + 1;
    usados.set(base, n);
    p.endereco = n > 1 ? `${base}-${n}` : base;
  });
};

export const criarCatalogo = (dados, dof = []) => {
  const catalogo = {
    plantas: lerPlantas(dados.plantas), refs: lerReferencias(dados.refs || []), materiais: new Map(),
    dof: [], chave: criarChave(dados.chave), gerado: dados.gerado || "",
  };
  juntarSnif(catalogo, dados.snif);
  juntarTabela(catalogo, dados.tabela);
  juntarCalendario(catalogo, dados.cal);
  juntarOrnamentais(catalogo, dados.orn);
  juntarZarc(catalogo);
  juntarCerrado(catalogo, dados.cerrado); // depois do ZARC: "melancia-do-cerrado" não é melancia
  juntarFenologia(catalogo, dados.feno);
  juntarNotas(catalogo, dados.notas);
  juntarDof(catalogo, dof);
  juntarBiblioteca(catalogo, dados.bib);
  juntarChave(catalogo);
  catalogo.plantas.forEach(p => {
    p.base = baseDe(p);
    dividirNome(p);
  });
  darEnderecos(catalogo.plantas);
  catalogo.porEndereco = new Map(catalogo.plantas.map(p => [p.endereco, p]));
  return catalogo;
};

export const chaveDaSelecao = p => `${normalizar(p.nomeExib)}|${normalizar(p.cient)}`;
