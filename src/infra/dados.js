// Busca os dados do app. No arquivo único eles vêm embutidos em window.DADOS_EMBUTIDOS.
const buscar = async nome => {
  const embutido = globalThis.DADOS_EMBUTIDOS?.[nome];
  if (embutido) return embutido;
  const resposta = await fetch(`dados/${nome}.json`);
  if (!resposta.ok) throw new Error(`Não foi possível abrir dados/${nome}.json`);
  return resposta.json();
};

export const buscarCatalogo = () => buscar("catalogo");
export const buscarDof = () => buscar("dof");

const zarc = new Map();
/** Um arquivo por cultura, baixado só quando a ficha precisa. Falhas não ficam guardadas. */
export const buscarZarc = arquivo => {
  if (!zarc.has(arquivo)) {
    const pedido = buscar(`zarc/${arquivo}`);
    pedido.catch(() => zarc.delete(arquivo));
    zarc.set(arquivo, pedido);
  }
  return zarc.get(arquivo);
};
