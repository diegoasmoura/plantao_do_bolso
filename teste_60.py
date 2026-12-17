"""Simula uma partida completa com 60 celulares.
Com o servidor rodando: python teste_60.py CHAVE [porta] [fase_para_parar]"""
import asyncio
import json
import os
import random
import sys

from websockets.asyncio.client import connect

CHAVE = sys.argv[1]
SENHA = os.environ.get("SENHA_SALA") or input("Senha da sala (aparece no telão): ")
BASE = f"ws://127.0.0.1:{sys.argv[2] if len(sys.argv) > 2 else 8000}/ws"
PARAR = sys.argv[3] if len(sys.argv) > 3 else None
IDS = ["rf", "acoes", "fiis", "dolar", "cripto"]


async def jogador(vistos, nomes, tokens):
    async with connect(f"{BASE}/jogador?codigo={SENHA}") as ws:
        feita = 0
        async for msg in ws:
            m = json.loads(msg)
            if m["tipo"] == "token":
                tokens.append(m["token"])
                await ws.send(json.dumps({"acao": "escolher", "heroi": 7}))  # todos disputam o mesmo
            if m["tipo"] == "ocupado":
                await ws.send(json.dumps({"acao": "escolher"}))  # perdeu: pega um surpresa
            if m["tipo"] != "estado":
                continue
            nomes[id(ws)] = m["eu"]["nome"]
            vistos.add((m["rodada"], m["fase"]))
            if m["fase"] == "decisao":
                assert "ano" not in m and "retornos" not in m, "vazou a resposta"
                if feita < m["rodada"]:
                    feita = m["rodada"]
                    c = dict.fromkeys(IDS, 0)
                    for _ in range(random.randint(6, 10)):
                        c[random.choice(IDS)] += 10
                    await asyncio.sleep(random.random())
                    await ws.send(json.dumps({"acao": "investir", "carteira": c, "confirmar": True}))
            if m["fase"] == "final":
                return m["eu"]["patrimonio"]


async def main():
    vistos, nomes, tokens = set(), {}, []
    tarefas = [asyncio.create_task(jogador(vistos, nomes, tokens)) for _ in range(60)]
    async with connect(f"{BASE}/telao?chave={CHAVE}") as t:
        while len(json.loads(await t.recv()).get("jogadores", [])) < 60:
            pass
        await asyncio.sleep(1)
        assert len(set(nomes.values())) == 60, "nomes repetidos"
        async with connect(f"{BASE}/jogador?codigo={SENHA}") as extra:
            assert "cheia" in json.loads(await extra.recv())["texto"]
        print("60 disputaram o mesmo herói e acabaram com heróis únicos; o 61º foi barrado")
        if PARAR == "lobby":
            await asyncio.sleep(3600)
        await t.send(json.dumps({"acao": "avancar", "fase": "lobby"}))
        ultima = None
        async for msg in t:
            m = json.loads(msg)
            if m["tipo"] != "estado" or (m["rodada"], m["fase"]) == ultima:
                continue
            ultima = (m["rodada"], m["fase"])
            if PARAR == m["fase"]:
                await asyncio.sleep(3600)
            if m["fase"] in ("turma", "revelacao", "ranking"):
                await t.send(json.dumps({"acao": "avancar", "fase": m["fase"]}))
            if m["fase"] == "final":
                for p in m["premios"]:
                    print(p["titulo"], "->", p["jogador"]["nome"], "|", p["motivo"])
                break
        valores = sorted(await asyncio.gather(*tarefas))
        assert len(vistos) == 1 + 6 * 4 + 1, sorted(vistos)
        print(f"Partida completa. Pior R$ {valores[0]:.0f}, mediana R$ {valores[30]:.0f}, melhor R$ {valores[-1]:.0f}")


asyncio.run(main())
