"""Gera dados/catalogo.json e dados/dof.json a partir da planilha e das outras fontes.

Uso: python3 -I ferramentas/gerar_dados.py planilha.xlsx pasta_das_fontes
A pasta das fontes tem especies_madeireiras_snif.csv, lista_especies_dof_*.xlsx, bib.json,
tabela.txt, cal.json, chave.json, ornamentais.json, notas.json, cerrado.json e fenologia.json.
"""
import csv
import datetime
import json
import re
import sys
from pathlib import Path

import openpyxl

DESTINO = Path(__file__).resolve().parent.parent / "dados"
ESPACAMENTO = r"\d+,\d+\s*[xX]\s*\d+,\d+|\d+,\d+ a \d+,\d+"


def limpar(valor):
    if isinstance(valor, float) and valor.is_integer():
        return int(valor)
    if isinstance(valor, (datetime.date, datetime.datetime)):
        return valor.isoformat()
    return valor


def ler_aba(livro, nome):
    if nome not in livro.sheetnames:
        return []
    linhas = livro[nome].iter_rows(values_only=True)
    return [[limpar(c) for c in l] for l in linhas if any(c not in (None, "") for c in l)]


def ler_plantas(livro):
    cabecalho, *linhas = ler_aba(livro, "Plantas")
    return [cabecalho] + [l for l in linhas if l[0] not in (None, "") or l[1] not in (None, "")]


def ler_snif(arquivo):
    bruto = arquivo.read_bytes()
    try:
        texto = bruto.decode("utf-8-sig")
    except UnicodeDecodeError:
        texto = bruto.decode("cp1252")
    return [l for l in csv.reader(texto.splitlines(), delimiter=";") if any(c.strip() for c in l)]


def ler_dof(arquivo):
    aba = openpyxl.load_workbook(arquivo, read_only=True).worksheets[0]
    linhas = [l[0] for l in aba.iter_rows(values_only=True) if l and l[0]]
    especies = {}
    for linha in list(csv.reader(linhas))[1:]:
        if len(linha) < 4 or not linha[1].strip():
            continue
        _, nomes = especies.setdefault(linha[1].strip(), (linha[0].strip(), []))
        popular = linha[3].strip()
        if popular and popular not in nomes:
            nomes.append(popular)
    return [[codigo, nome, "|".join(nomes)] for nome, (codigo, nomes) in especies.items()]


def ler_linha_da_tabela(linha, vida):
    colunas = re.split(r"\s{2,}", linha.strip())
    if len(colunas) < 2 or not re.fullmatch(r"[RBMAE](?:/[RBMAE])?", colunas[-1]) or not re.match(r"[a-zà-úç]", colunas[0]):
        return None
    nome, meio = colunas[0], colunas[1:-1]
    junto = re.search(ESPACAMENTO, nome)
    if junto:
        meio, nome = [nome[junto.start():]] + meio, nome[:junto.start()].strip()
    espaco = next((c for c in meio if re.fullmatch(ESPACAMENTO, c)), "")
    colheita = " ".join(c for c in meio if c != espaco)
    misturado = re.match(rf"^({ESPACAMENTO})\s+(.*)$", colheita)
    if misturado and not espaco:
        espaco, colheita = misturado.groups()
    return {"nome": nome.rstrip("*").strip(), "borda": nome.endswith("*"), "espac": espaco.replace("X", "x"),
            "colheita": colheita.strip(), "estrato": colunas[-1], "vida": vida}


def ler_tabela(arquivo):
    vida, linhas = "", []
    for linha in arquivo.read_text(encoding="utf-8").splitlines():
        grupo = re.search(r"Tempo de vida:\s*(.+?)\s*$", linha)
        if grupo:
            vida = grupo.group(1).replace("Mais que", "Mais de")
            continue
        if re.search(r"Esp[ée]cies|recomendado|para planta|Fonte|Obs:|^\s*\*|Estratos ocupados por algumas outras", linha):
            continue
        lida = ler_linha_da_tabela(linha, vida)
        if lida:
            linhas.append(lida)
    return linhas


def gravar(nome, conteudo):
    (DESTINO / nome).write_text(json.dumps(conteudo, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")


def main():
    planilha, fontes = Path(sys.argv[1]), Path(sys.argv[2])
    livro = openpyxl.load_workbook(planilha, data_only=True)
    ler_json = lambda nome: json.loads((fontes / nome).read_text(encoding="utf-8"))
    catalogo = {
        "plantas": ler_plantas(livro), "refs": ler_aba(livro, "Referências"),
        "snif": ler_snif(fontes / "especies_madeireiras_snif.csv"), "bib": ler_json("bib.json"),
        "tabela": ler_tabela(fontes / "tabela.txt"), "cal": ler_json("cal.json"), "chave": ler_json("chave.json"),
        "orn": ler_json("ornamentais.json"), "notas": ler_json("notas.json"),
        "cerrado": ler_json("cerrado.json"), "feno": ler_json("fenologia.json"), "gerado": datetime.date.today().isoformat(),
    }
    dof = ler_dof(max(fontes.glob("lista_especies_dof_*.xlsx")))
    gravar("catalogo.json", catalogo)
    gravar("dof.json", dof)
    print(f"{len(catalogo['plantas']) - 1} plantas na planilha, {len(dof)} espécies no DOF")


if __name__ == "__main__":
    main()
