// Chave dicotômica: caminhos até cada família e família de cada planta.
import { vazio, normalizar } from "./nomes.js";

export const ID_LORENZI = 37;
const CHAVE_VAZIA = { passos: {}, familias: [], lorenzi: { sin: {}, paginas: {} } };

export const destinoFamilia = destino => (typeof destino === "string" ? destino.slice(2) : null);

/** Percorre a chave e guarda, para cada família, todos os caminhos até ela. */
export const criarChave = (dados = CHAVE_VAZIA) => {
  const caminhos = {};
  const andar = (n, trilha) => (dados.passos[n] || []).forEach(([, destino], opcao) => {
    const nova = [...trilha, [Number(n), opcao]];
    const familia = destinoFamilia(destino);
    if (familia) return (caminhos[familia] ||= []).push(nova);
    return andar(destino, nova);
  });
  andar(1, []);
  return { ...dados, caminhos };
};

export const textoDoPasso = (chave, [n, opcao]) => chave.passos[n][opcao][0];
export const rotuloDoPasso = ([n, opcao]) => `${n}${opcao ? "'" : ""}`;

const ehBinomioValido = ([genero, epiteto]) =>
  /^[A-Z][a-z]+$/.test(genero) && /^[a-z-]+$/.test(epiteto ?? "") && !/^(sp|spp)$/.test(epiteto);

const generoDe = p => {
  const nomes = [p.snif?.aceito, p.cient, p.snif?.especie].filter(x => !vazio(x));
  const palavras = nomes.map(n => String(n).split(/[,;]|\(sin\./)[0].replace(/\(.*?\)/g, " ").trim().split(/\s+/)).find(ehBinomioValido);
  return palavras ? palavras[0] : "";
};

const familiaAtual = (chave, familia) => {
  const f = String(familia || "").trim().split(/\s|\(/)[0];
  if (!f) return "";
  const nome = f.charAt(0).toUpperCase() + f.slice(1).toLowerCase();
  return chave.lorenzi?.sin?.[nome] || nome;
};

/** Define p.famChave e de onde ela veio: planilha, gênero de outra planta ou nome popular. */
export const juntarChave = ({ plantas, chave }) => {
  const declarada = p => familiaAtual(chave, p.familia) || familiaAtual(chave, p.snif?.familia);
  const porGenero = {};
  plantas.forEach(p => {
    const g = generoDe(p);
    if (g && declarada(p)) porGenero[g] ||= declarada(p);
  });
  const deduzir = p => {
    if (declarada(p)) return [declarada(p), false];
    if (porGenero[generoDe(p)]) return [porGenero[generoDe(p)], true];
    const peloNome = chave.porNome?.[p.nomeExib];
    return peloNome ? [peloNome, "nome"] : ["", false];
  };
  plantas.forEach(p => {
    [p.famChave, p.famViaGenero] = deduzir(p);
    p.chaveOk = Boolean(p.famChave && chave.caminhos[p.famChave]);
  });
};

const LENHOSA = /Árvore|Arbusto|Palmeira|Pinheiro/;
const HERBACEA = /Hortaliça|Erva|Tubérculo|Grão|PANC|Medicinal/;

const pontuarCaminho = (chave, p, trilha) => {
  const textos = trilha.map(passo => normalizar(textoDoPasso(chave, passo)));
  const nome = normalizar(p.nomeExib);
  const palavras = nome.split(/[^a-z0-9-]+/).filter(w => w.length >= 4);
  const exemplos = (textos.at(-1).match(/\(([^)]*)\)\s*$/)?.[1] ?? "").split(/,\s*/).filter(Boolean);
  const comeca = t => textos.some(x => x.startsWith(t));
  let nota = 0;
  if (exemplos.some(e => e === nome || nome.startsWith(`${e} `) || palavras.includes(e))) nota += 5;
  if (p.tipoL.some(t => LENHOSA.test(t)) && comeca("arvores ou arbustos")) nota += 2;
  if (p.tipoL.some(t => HERBACEA.test(t)) && comeca("ervas")) nota += 2;
  if (!p.tipoL.includes("Trepadeira") && comeca("trepadeiras com gavinhas")) nota -= 3;
  return nota;
};

/** Caminhos até a família da planta, do mais parecido com ela para o menos. */
export const caminhosDaPlanta = (chave, p) =>
  (chave.caminhos[p.famChave] || [])
    .map(trilha => [pontuarCaminho(chave, p, trilha), trilha])
    .sort((a, b) => b[0] - a[0])
    .map(([, trilha]) => trilha);
