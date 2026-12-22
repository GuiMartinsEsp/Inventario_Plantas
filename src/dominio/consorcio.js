// Consórcio: quem ocupa cada estrato em cada etapa da sucessão.
import { ESTRATOS, ETAPAS } from "./vocabulario.js";

export const ocupantes = (plantas, estrato, etapa) =>
  plantas.filter(p => p.estratoL.includes(estrato) && p.sucSafL.includes(etapa.valor));

/** Linhas = estratos, colunas = etapas, valor = número de plantas. */
export const mapaDeOcupacao = plantas => ESTRATOS.map(e => ETAPAS.map(t => ocupantes(plantas, e, t).length));

export const semLugar = plantas =>
  plantas.filter(p => !p.estratoL.some(e => ESTRATOS.includes(e)) || !ETAPAS.some(t => p.sucSafL.includes(t.valor)));

/** Primeira etapa com alguma planta, para não abrir a tela vazia. */
export const primeiraEtapaOcupada = plantas =>
  Math.max(0, ETAPAS.findIndex(t => plantas.some(p => p.sucSafL.includes(t.valor) && p.estratoL.length)));
