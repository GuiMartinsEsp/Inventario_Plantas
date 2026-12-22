// Leitura e comparação de nomes de plantas e de valores escritos à mão na planilha.

export const vazio = v => v === null || v === undefined || v === "" || v === false;

export const normalizar = s =>
  String(s ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

export const maiuscula = s => {
  const t = s.trim();
  return t.charAt(0).toUpperCase() + t.slice(1);
};

/** Divide "Alto, Médio" ou "Alimentação; Biomassa" sem quebrar o que está entre parênteses. */
export const partes = valor => {
  if (vazio(valor)) return [];
  const saida = [];
  let atual = "";
  let nivel = 0;
  for (const c of String(valor)) {
    if (c === "(") nivel++;
    if (c === ")") nivel = Math.max(0, nivel - 1);
    if (nivel === 0 && /[,;\n]/.test(c)) {
      saida.push(atual);
      atual = "";
      continue;
    }
    atual += c;
  }
  saida.push(atual);
  return saida.map(x => x.trim().replace(/\.+$/, "").trim()).filter(Boolean);
};

/** Nome popular simplificado para comparar listas diferentes. */
export const nomePopular = s =>
  normalizar(s).replace(/-/g, " ").replace(/[^a-z0-9 ]/g, " ").replace(/\s+/g, " ").trim();

/** "Persea americana Mill." → "persea americana" */
export const binomio = s => {
  const palavras = normalizar(s).replace(/\(.*?\)/g, " ").match(/[a-z]+/g) || [];
  return palavras.length >= 2 ? `${palavras[0]} ${palavras[1]}` : "";
};

/** Variedade ou subespécie, quando houver. */
export const infraespecie = s => {
  const m = normalizar(s).match(/\b(var|subsp)\.?\s+([a-z]+)/);
  return m ? m[2] : "";
};

/** Uma célula pode trazer mais de um nome científico. */
export const separarCientificos = s => (vazio(s) ? [] : String(s).split(/[,;]|\(sin\./));

export const nomesDaPlanta = p => {
  const nomes = new Set();
  String(p.nome ?? "").replace(/\[\d+\]/g, "").split(/,|;|\/|\bou\b/).forEach(x => nomes.add(nomePopular(x)));
  (p.snif?.vern ?? []).forEach(v => nomes.add(nomePopular(v)));
  nomes.delete("");
  return [...nomes];
};

export const temBinomio = (p, b) =>
  [p.cient, p.snif?.especie, p.snif?.aceito].some(c => !vazio(c) && binomio(String(c)) === b);
