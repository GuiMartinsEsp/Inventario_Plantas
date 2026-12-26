# Inventário de plantas

App de plantas agroflorestais: lista por estrato e sucessão, montagem de consórcio, chave de
identificação de famílias, biblioteca de referências e lista DOF.

Abre em https://guimartinsesp.github.io/Inventario_Plantas/ e funciona sem internet depois da primeira visita.

## Instalar no celular

- **iPhone:** abra o endereço no Safari, toque em **Compartilhar** e em **Adicionar à Tela de Início**.
- **Android:** abra no Chrome e toque em **Instalar app**.

## Atualizar as plantas

- **Só no seu aparelho:** em **Consultar → Planilha**, escolha o seu .xlsx.
- **Para todos:** gere os dados de novo a partir da planilha e publique:

  ```
  python3 -I ferramentas/gerar_dados.py planilha.xlsx pasta_das_fontes
  node ferramentas/publicar.mjs
  ```

  Os dados dos livros do Cerrado e da araucária (refs 41 a 50) e o estrato e a sucessão das 14 frutas do Cerrado (refs 51 a 60, em `saf_cerrado.py`) são postos em `bib.json`, `notas.json` e `cerrado.json` pelo `cerrado.py`,
  que fica na pasta das fontes. Rode antes do `gerar_dados.py` se a planilha ganhar plantas.

  Os meses de flor e de fruto maduro, por estado, ficam em `fenologia.json`. Só entram lugares do Cerrado e da Mata Atlântica. Quem o gera é o `fenologia.py`, na mesma pasta:
  ele lê os livros da Embrapa e junta o que está em `fenologia_extra.py`. Para corrigir ou somar uma planta, mexa nesse segundo arquivo.

  Depois faça o commit. Rode o `publicar.mjs` após **qualquer** mudança: ele troca a versão no `sw.js`,
  e sem isso os celulares continuam com a versão guardada.

## Como o código está organizado

O app não precisa ser compilado. O GitHub Pages serve os arquivos como estão.

| Pasta | O que tem |
| --- | --- |
| `dados/` | `catalogo.json` (planilha, SNIF, tabela, calendário, chave, livros) `dof.json` (lista do IBAMA, carregada depois da tela abrir) e `zarc/` (janelas de plantio de MG, um arquivo por cultura) |
| `src/dominio/` | Regras: leitura da planilha, cruzamento das fontes, filtros, consórcio e chave. Não mexe na tela |
| `src/infra/` | Dados, armazenamento no aparelho, leitura de .xlsx, exportação e uso sem internet |
| `src/componentes/` | Desenhos das plantas, cenas, ícones e peças pequenas |
| `src/telas/` | Uma tela por arquivo: plantas, ficha, filtros, consórcio, identificar e consultar |
| `estilos/` | Cores e letras em `base.css`, depois um arquivo por tela |
| `ferramentas/` | Gerar dados, publicar e juntar tudo num arquivo só |

Testes: `npm test`. Para ver no computador: `python3 -m http.server` nesta pasta.
Para gerar um .html único: `npm install` e `node ferramentas/arquivo-unico.mjs plantas.html`.

## Observações

- Os PDFs da biblioteca **não** estão no repositório, porque são livros com direitos autorais. As fichas mostram
  livro e página. Para os links abrirem no seu computador, ponha a pasta `biblioteca` ao lado do `index.html`.
- O consórcio fica guardado no navegador de cada aparelho. Em **Consultar → Planilha** dá para levar uma cópia para outro.
- Letra: Alegreya Sans, da Huerta Tipográfica (licença OFL em `fontes/`).
