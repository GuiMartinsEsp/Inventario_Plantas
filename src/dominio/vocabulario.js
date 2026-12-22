// Palavras do sistema agroflorestal: estratos, sucessão, funções e colunas da planilha.

export const ESTRATOS = ["Emergente", "Alto", "Médio", "Baixo", "Rasteiro"];

export const OCUPACAO = {
  Emergente: "cerca de 20% de ocupação",
  Alto: "cerca de 40%",
  "Médio": "cerca de 60%",
  Baixo: "cerca de 80%",
  Rasteiro: "cobertura do solo",
};

/** Etapas da sucessão no SAF. `valor` é o texto usado na planilha. */
export const ETAPAS = [
  { valor: "Placenta I (até 6 meses)", nome: "Placenta I", tempo: "até 6 meses", curto: "6 m" },
  { valor: "Placenta II (até 12 meses)", nome: "Placenta II", tempo: "até 12 meses", curto: "1 ano" },
  { valor: "Placenta III (até 2 anos)", nome: "Placenta III", tempo: "até 2 anos", curto: "2 a" },
  { valor: "Secundária I (2 a 5 anos)", nome: "Secundária I", tempo: "2 a 5 anos", curto: "5 a" },
  { valor: "Secundária II (5 a 15 anos)", nome: "Secundária II", tempo: "5 a 15 anos", curto: "15 a" },
  { valor: "Secundária III (15 a 30 anos)", nome: "Secundária III", tempo: "15 a 30 anos", curto: "30 a" },
  { valor: "Clímax (30+ anos)", nome: "Clímax", tempo: "mais de 30 anos", curto: "30+" },
];
export const SUCESSAO = ETAPAS.map(e => e.valor);

export const SUCESSAO_ECOLOGICA = ["Pioneira", "Secundária inicial", "Secundária tardia", "Primária"];
export const PORTES = ["Rasteiro", "Baixo (< 1 metro)", "Médio-baixo (1 -> 2m)", "Médio (2 -> 4m)", "Médio-alto (4 -> 15m)", "Alto (15 -> 30m)", "Muito alto (> 30m)"];
export const RENDAS = ["Excelente", "Alto", "Médio", "Baixo"];
export const TEMPOS_DE_VIDA = ["Até 6 meses", "Até 3 anos", "Até 10 anos", "Até 50 anos", "Mais de 50 anos"];
export const MESES = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun", "Jul", "Ago", "Set", "Out", "Nov", "Dez"];
export const LETRA_DO_ESTRATO = { R: "Rasteiro", B: "Baixo", M: "Médio", A: "Alto", E: "Emergente" };

export const AMEACAS = { VU: "Vulnerável (VU)", EN: "Em perigo (EN)", CR: "Criticamente em perigo (CR)" };
export const ORIGENS_SNIF = {
  NATIVA: "Nativa (Brasil)",
  CULTIVADA: "Exótica (cultivada)",
  NATURALIZADA: "Exótica (naturalizada)",
  "nao.ocorre.no.Brasil": "Não ocorre no Brasil",
};

export const INVASORA = "Invasora alto impacto";
export const FUNCOES = [
  ["fixN", "Fixa nitrogênio"],
  ["biomassa", "Biomassa"],
  ["melifera", "Melífera"],
  ["avifauna", "Atrai avifauna"],
  ["forrageiro", "Forrageira"],
  ["decidua", "Decídua/caduca"],
  ["invasora", INVASORA],
];

/** Coluna da planilha → campo da planta. Colunas novas aparecem na ficha em "Outros dados". */
export const COLUNAS = {
  "Nome científico": "cient", "Nome comum": "nome", "Família": "familia", "Tipo": "tipo",
  "Usos específicos": "usos", "Semente": "semente", "Estrato": "estrato", "Gr. Suc. Ecológico": "sucEco",
  "Sistema SAF": "sistema", "Gr. Suc. SAF": "sucSaf", "Ciclo de vida SAF": "ciclo", "Tempo para colher": "colher",
  "Porte": "porte", "Tempo de vida": "vida", "Esp. Mono. Linha": "espLinha", "Esp. Mono. Entrelinha": "espEntre",
  "Origem": "origem", "Condições de origem": "condOrigem", "Invasora Alto Impacto": "invasora", "Plantio": "plantio",
  "Manejo": "manejo", "Poda": "poda", "Função": "funcao", "Fixação de N": "fixN", "Forrageiro": "forrageiro",
  "Biomassa": "biomassa", "Melífera": "melifera", "Atração de avifauna": "avifauna", "Decídua/caduca": "decidua",
  "Potencial de Renda": "renda", "Biomas": "biomas", "Folhas": "folhas", "Flores": "flores", "Frutos": "frutos",
  "Florescimento": "florescimento", "Observações gerais": "obs", "Usos detalhados": "usosDet",
  "Propriedades utilizando": "propriedades", "Fonte": "fonte", "Imagem": "imagem", "Foto": "imagem", "Link imagem": "imagem",
};
