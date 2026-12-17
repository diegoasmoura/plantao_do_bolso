"""Confere que as salas não se misturam. Com o servidor rodando: python teste_salas.py [porta]"""
import asyncio
import json
import sys
import urllib.error
import urllib.request

from websockets.asyncio.client import connect

PORTA = sys.argv[1] if len(sys.argv) > 1 else 8000
HTTP, WS = f"http://127.0.0.1:{PORTA}", f"ws://127.0.0.1:{PORTA}/ws"
CAMINHO = {"p": "/plantao", "d": "/deolho", "a": ""}


def pedir(caminho, dados=None):
    corpo = None if dados is None else json.dumps(dados).encode()
    with urllib.request.urlopen(urllib.request.Request(HTTP + caminho, corpo, {"Content-Type": "application/json"})) as r:
        return r.url, r.read().decode()


def criar(versao):
    return json.loads(pedir("/salas", {"versao": versao})[1])


async def ler(ws, tipo, quando=lambda m: True):
    async with asyncio.timeout(5):
        while True:
            m = json.loads(await ws.recv())
            if m["tipo"] == tipo and quando(m):
                return m


async def entrar(sala, token="", codigo=None):
    ws = await connect(f"{WS}{CAMINHO[sala['versao']]}/jogador?token={token}&codigo={sala['senha'] if codigo is None else codigo}")
    t = await ler(ws, "token")
    ir = await ler(ws, "ir")
    assert ir["para"] == "/" + sala["versao"], ir
    return ws, t


async def telao(sala):
    return await connect(f"{WS}{CAMINHO[sala['versao']]}/telao?chave={sala['chave']}")


async def main():
    salas = [criar(v) for v in ("p", "p", "d", "a")]
    a, b, c, d = salas
    assert len({s["senha"] for s in salas}) == len({s["chave"] for s in salas}) == 4
    ts = [await telao(s) for s in salas]

    # Mesmo herói em todas: cada sala tem o seu elenco.
    gente = [await entrar(s) for s in salas]
    for (ws, _), t in zip(gente, ts):
        await ws.send('{"acao":"escolher","heroi":7}')
        m = await ler(t, "estado", lambda m: m.get("jogadores"))
        assert m["total"] == 1 and m["jogadores"][0]["heroi"] == 7, m

    # Começar a primeira não mexe na segunda.
    await ts[0].send('{"acao":"avancar","rodada":-1,"duracao":"rapida"}')
    await ler(ts[0], "estado", lambda m: m["fase"] == "abertura")
    novo = await telao(b)
    assert (await ler(novo, "estado"))["fase"] == "lobby"

    # Sem senha, o aparelho volta para a sala dele; com o código de volta, também.
    for (_, t), s in zip(gente, salas):
        for token, codigo in ((t["token"], ""), ("", t["codigo"])):
            ws, de_novo = await entrar(s, token, codigo)
            assert de_novo["token"] == t["token"]
            await ws.close()

    # Quem lê o QR de outra sala troca de sala.
    ws, t = await entrar(b, gente[0][1]["token"])
    assert t["token"] != gente[0][1]["token"] and t["novo"]

    # Trocar o programa de uma sala leva só a turma dela, com o mesmo herói.
    pedir(f"/deolho?chave={b['chave']}")
    assert (await ler(gente[1][0], "ir"))["para"] == "/d"
    ws, t = await entrar({**b, "versao": "d"}, gente[1][1]["token"], "")
    assert (await ler(ws, "estado"))["eu"]["heroi"] == 7
    try:
        await asyncio.wait_for(ler(gente[2][0], "ir"), .5)
        raise SystemExit("a troca de programa vazou para outra sala")
    except TimeoutError:
        pass

    # Senha e chave erradas.
    async with connect(f"{WS}/plantao/jogador?codigo=0000") as ws:
        assert (await ler(ws, "senha"))["errada"]
    for caminho in ("/endereco", "/qr.svg"):
        try:
            pedir(caminho + "?chave=x")
            raise SystemExit(caminho + " aceitou chave errada")
        except urllib.error.HTTPError as erro:
            assert erro.code == 403

    # Encerrar tira todos da sala, e só dela.
    pedir("/salas/encerrar", {"chave": a["chave"]})
    assert (await ler(gente[0][0], "removido"))["texto"]
    await ts[0].wait_closed()
    assert ts[0].close_code == 4403
    vivas = json.loads(pedir("/salas/minhas", {"chaves": [s["chave"] for s in salas]})[1])
    assert [s["chave"] for s in vivas] == [s["chave"] for s in (b, c, d)]
    assert pedir(f"/plantao?chave={a['chave']}")[0].endswith("/?encerrada=1")
    for s in (b, c, d):
        pedir("/salas/encerrar", {"chave": s["chave"]})
    print("Salas separadas: tudo certo.")


asyncio.run(main())
