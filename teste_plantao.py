"""Plateia simulada para o Plantão do Bolso. Com o servidor rodando:
    python teste_plantao.py CHAVE [porta]               confere as três durações, com 60 heróis
    python teste_plantao.py CHAVE [porta] ensaio [30]   põe 30 heróis na sala para você ensaiar; Ctrl+C tira"""
import asyncio
import json
import os
import random
import sys

from websockets.asyncio.client import connect

from perguntas import DURACOES
from plantao import PASSOS

PERGUNTAS = ("abertura", "pergunta", "compromisso")
CHAVE = sys.argv[1]
SENHA = os.environ.get("SENHA_SALA") or input("Senha da sala (aparece no telão): ")
BASE = f"ws://127.0.0.1:{sys.argv[2] if len(sys.argv) > 2 else 8000}/ws/plantao"
ENSAIO = len(sys.argv) > 3 and sys.argv[3] == "ensaio"
QUANTOS = int(sys.argv[4]) if len(sys.argv) > 4 else 30 if ENSAIO else 60


async def heroi(fim):
    feita = None
    async with connect(f"{BASE}/jogador?codigo={SENHA}") as ws:
        async for msg in ws:
            m = json.loads(msg)
            if m["tipo"] == "ocupado":
                await ws.send(json.dumps({"acao": "escolher"}))
            if m["tipo"] != "estado":
                continue
            fase = m["fase"]
            if fase == "lobby" and m["eu"]["heroi"] is None:
                feita = None
                await asyncio.sleep(random.random() * (8 if ENSAIO else 1))
                await ws.send(json.dumps({"acao": "escolher"}))
            assert not {"texto", "opcoes", "certa", "licao"} & set(m), "o celular é só controle"
            if fase in PERGUNTAS and feita != m["rodada"]:
                feita = m["rodada"]
                await asyncio.sleep(random.random() * (9 if ENSAIO else .3))
                valor = random.randrange(2)
                await ws.send(json.dumps({"acao": "responder", "rodada": m["rodada"], "valor": valor, "confirmar": True}))
            if fase == "fim" and not ENSAIO:
                fim.append(m)
                return


async def conferir(duracao):
    fim = []
    async with connect(f"{BASE}/telao?chave={CHAVE}") as t:
        await t.send(json.dumps({"acao": "reiniciar"}))  # zera antes de a plateia chegar
        while json.loads(await t.recv())["fase"] != "lobby":
            pass
        tarefas = [asyncio.create_task(heroi(fim)) for _ in range(QUANTOS)]
        while True:
            m = json.loads(await t.recv())
            if m["fase"] == "lobby" and len(m["jogadores"]) >= QUANTOS and m["online"] >= QUANTOS:
                break
        ultima, fases = None, []
        await t.send(json.dumps({"acao": "avancar", "rodada": -1, "duracao": duracao}))
        async for msg in t:
            m = json.loads(msg)
            if m["fase"] != "lobby":
                assert "jogadores" not in m and '"resposta"' not in msg, "telão recebeu resposta individual"
            if m["fase"] == "pergunta":
                assert "certa" not in m and "licao" not in m, "vazou a resposta no telão"
            if "opcoes" in m:
                assert len(m["opcoes"]) == 2
            if m["rodada"] == ultima or m["fase"] == "lobby":
                continue
            ultima = m["rodada"]
            fases.append(m["fase"])
            if m["fase"] == "resultado":
                print(f"  {m['resultado']['manchete']}")
            if m["fase"] == "resultado":
                assert all(v["lado"] in (0, 1) for v in m["turma"]), "herói sem lugar no resultado"
            if m["fase"] == "mesas":
                tamanhos = [len(x["herois"]) for x in m["mesas"]]
                assert sum(tamanhos) >= QUANTOS and max(tamanhos) <= 5 and max(tamanhos) - min(tamanhos) <= 1, tamanhos
            if m["fase"] == "fim":
                assert len(m["final"]["temas"]) == 5 and m["final"]["geral"] == m["soma"]
                print(f"  ESTIMATIVA FINAL: {m['final']['geral']}%. {m['final']['manchete']}")
                break
            if m["fase"] not in PERGUNTAS:
                await t.send(json.dumps({"acao": "avancar", "rodada": m["rodada"]}))
    await asyncio.gather(*tarefas)
    assert fases == [f for f, _, _ in PASSOS[duracao]], fases
    print(f"Duração {duracao}, {QUANTOS} heróis: todos responderam, e o celular não recebeu nenhuma pergunta ou resposta.\n")


async def main():
    if ENSAIO:
        print(f"{QUANTOS} heróis entrando. Abra o telão e clique em Começar. Ctrl+C para tirar.")
        await asyncio.gather(*(heroi([]) for _ in range(QUANTOS)))
    else:
        for duracao in DURACOES:
            await conferir(duracao)


try:
    asyncio.run(main())
except KeyboardInterrupt:
    pass
