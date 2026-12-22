// Mensagem curta no rodapé, com ação opcional.
let relogio;

export const avisar = (texto, acao) => {
  const caixa = document.querySelector("#aviso");
  caixa.textContent = texto;
  if (acao) {
    const botao = document.createElement("button");
    botao.type = "button";
    botao.textContent = acao.rotulo;
    botao.addEventListener("click", acao.fazer);
    caixa.append(botao);
  }
  caixa.classList.add("visivel");
  clearTimeout(relogio);
  relogio = setTimeout(() => caixa.classList.remove("visivel"), acao ? 12000 : 2800);
};
