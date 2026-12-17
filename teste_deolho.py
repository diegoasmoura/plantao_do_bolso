"""Plateia simulada para o De Olho no Bolso. Com o servidor rodando:
    python teste_deolho.py CHAVE [porta]               confere um programa completo, com 60 heróis
    python teste_deolho.py CHAVE [porta] ensaio [30]   põe 30 heróis na sala para você ensaiar; Ctrl+C tira"""
import asyncio
import json
import os
import random
import sys

from websockets.asyncio.client import connect

from deolho import PASSOS
from reportagem import LUGARES

CHAVE = sys.argv[1]
SENHA = os.environ.get("SENHA_SALA") or input("Senha da sala (aparece no telão): ")
BASE = f"ws://127.0.0.1:{sys.argv[2] if len(sys.argv) > 2 else 8000}/ws/deolho"
ENSAIO = len(sys.argv) > 3 and sys.argv[3] == "ensaio"
QUANTOS = int(sys.argv[4]) if len(sys.argv) > 4 else 30 if ENSAIO else 60
RESPOSTA = ("certa", "explicacao")


async def heroi(fim):
    feita, certos = None, 0
    async with connect(f"{BASE}/jogador?codigo={SENHA}") as ws:
        async for msg in ws:
            m = json.loads(msg)
            if m["tipo"] == "ocupado":
                await ws.send(json.dumps({"acao": "escolher"}))
            if m["tipo"] != "estado":
                continue
            fase, eu = m["fase"], m["eu"]
            if fase == "lobby" and eu["heroi"] is None:
                feita, certos = None, 0
                await asyncio.sleep(random.random() * (8 if ENSAIO else 1))
                await ws.send(json.dumps({"acao": "escolher"}))
            if fase == "desafio":
                assert not any(x in m for x in RESPOSTA), "vazou a resposta"
                assert eu["meses"] == certos, "o fôlego entregou a resposta antes da hora"
            if fase == "desafio_r" and feita == m["rodada"] - 1:
                feita = None
                certos += eu["resposta"] == m["certa"]
                assert eu["meses"] == certos
            if fase in ("espelho", "desafio") and feita != m["rodada"]:
                feita = m["rodada"]
                await asyncio.sleep(random.random() * (9 if ENSAIO else .5))
                valor = random.randrange(len(m["opcoes"]))
                if fase == "desafio" and random.random() < .5:
                    valor = LUGARES[m["numero"] - 1]["certa"]
                await ws.send(json.dumps({"acao": "responder", "rodada": m["rodada"], "valor": valor, "confirmar": True}))
            if fase == "podio" and not ENSAIO:
                fim.append(m)
                return


async def conferir():
    fim = []
    tarefas = [asyncio.create_task(heroi(fim)) for _ in range(QUANTOS)]
    async with connect(f"{BASE}/telao?chave={CHAVE}") as t:
        while len(json.loads(await t.recv()).get("jogadores", [])) < QUANTOS:
            pass
        ultima, fases = None, []
        await t.send(json.dumps({"acao": "avancar", "rodada": -1}))
        async for msg in t:
            m = json.loads(msg)
            if m["fase"] != "lobby":
                assert "jogadores" not in m and '"resposta"' not in msg, "telão recebeu resposta individual"
            if m["rodada"] == ultima or m["fase"] == "lobby":
                continue
            ultima = m["rodada"]
            fases.append(m["fase"])
            if m["fase"] == "desafio":
                assert not any(x in m for x in RESPOSTA), "vazou a resposta no telão"
            if m["fase"].endswith("_r"):
                assert (QUANTOS < 5) == (m["resultado"]["fatias"] is None)
                print(f"  {m['resultado']['manchete']}")
            if m["fase"] == "raiox":
                assert len(m["retrato"]) == (len(LUGARES) if QUANTOS >= 5 else 0)
            if m["fase"] == "podio":
                final = m["ranking"]
                break
            if m["fase"] not in ("espelho", "desafio"):
                await t.send(json.dumps({"acao": "avancar", "rodada": m["rodada"]}))
    await asyncio.gather(*tarefas)
    assert fases == [p[0] for p in PASSOS], fases
    assert all(m["eu"]["raiox"] for m in fim)
    melhor = max(m["eu"]["meses"] for m in fim)
    assert not melhor or final[0]["posicao"] == 1 and final[0]["meses"] == melhor
    assert all((m["eu"]["posicao"] is None) == (m["eu"]["meses"] == 0) for m in fim)
    print(f"Programa completo com {QUANTOS} heróis: pódio e raio-x conferidos, sem vazar respostas.")


async def main():
    if ENSAIO:
        print(f"{QUANTOS} heróis entrando. Abra o telão e clique em Começar. Ctrl+C para tirar.")
        await asyncio.gather(*(heroi([]) for _ in range(QUANTOS)))
    else:
        await conferir()


try:
    asyncio.run(main())
except KeyboardInterrupt:
    pass
