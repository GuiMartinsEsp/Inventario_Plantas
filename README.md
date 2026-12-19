# Inventário de plantas

App da lista interativa de plantas agroflorestais: filtros por estrato, sucessão e funções,
matriz SAF, chave de identificação de famílias, biblioteca de referências e lista DOF.

Funciona no navegador, pode ser instalado na tela inicial do celular e abre sem internet
depois da primeira visita.

## Publicar no GitHub Pages

1. No GitHub, crie um repositório novo .
2. Clique em **Add file → Upload files** e arraste **todo o conteúdo desta pasta**
   (`index.html`, `manifest.webmanifest`, `sw.js`, `.nojekyll`, `README.md` e a pasta `icones`).
   Depois clique em **Commit changes**.
3. Vá em **Settings → Pages**. Em *Build and deployment*, escolha **Deploy from a branch**,
   branch **main** e pasta **/ (root)**, e salve.
4. Em um ou dois minutos o app fica em https://guimartinsesp.github.io/Inventario_Plantas/.

## Instalar no iPhone

Abra o endereço no **Safari**, toque em **Compartilhar** e depois em **Adicionar à Tela de Início**.
No Android, abra no Chrome e toque em **Instalar app**.

## Atualizar a lista

Substitua o `index.html` pelo novo arquivo (Upload files, mesmo nome) e faça o commit.
O app baixa a versão nova na próxima vez que abrir com internet.

Você também pode atualizar pela própria página, no botão **⟳ Atualizar planilha**,
escolhendo o seu .xlsx. Isso fica salvo só naquele aparelho.

## Observações

- Os PDFs da biblioteca **não** estão no repositório: são livros com direitos autorais e,
  num repositório público, ficariam disponíveis para qualquer pessoa. As fichas continuam
  mostrando livro e página. Se quiser os links funcionando no seu computador, coloque a
  pasta `biblioteca` ao lado do `index.html` só na sua cópia local (ela está no `.gitignore`).
- A seleção de plantas fica guardada no navegador de cada aparelho.
