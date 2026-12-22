// O que fica guardado neste aparelho. As chaves são as mesmas da versão anterior do app.
import { avisar } from "../componentes/aviso.js";

const PLANILHA = "plantas.dados.v1";
const SELECAO = "plantas.fav.v1";
const MUNICIPIO = "plantas.zarcMun";

const ler = (chave, padrao) => {
  try {
    return JSON.parse(localStorage.getItem(chave)) ?? padrao;
  } catch {
    return padrao;
  }
};

const gravar = (chave, valor) => {
  try {
    localStorage.setItem(chave, JSON.stringify(valor));
    return true;
  } catch {
    avisar("Sem espaço no navegador para salvar.");
    return false;
  }
};

export const lerPlanilhaSalva = () => ler(PLANILHA, null);
export const salvarPlanilha = dados => gravar(PLANILHA, dados);
export const esquecerPlanilha = () => localStorage.removeItem(PLANILHA);
export const lerMunicipio = () => ler(MUNICIPIO, "");
export const salvarMunicipio = geocodigo => gravar(MUNICIPIO, geocodigo);
export const lerSelecao = () => new Set(ler(SELECAO, []));
export const salvarSelecao = selecao => gravar(SELECAO, [...selecao]);
