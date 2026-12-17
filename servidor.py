"""Servidor do De Olho no Bolso, do Plantão do Bolso e do jogo de investimentos. Rode com: python servidor.py"""
import asyncio
import os
import secrets
import socket
import time
from pathlib import Path

import segno
import uvicorn
from fastapi import FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import FileResponse, HTMLResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles

from conteudo import ATIVOS, HEROIS, RODADAS
from jogo import MAX_JOGADORES, SALDO_INICIAL, ErroJogo, Jogo
from deolho_rede import Reportagem
from estudio_rede import criar_rotas
from plantao_rede import Redacao
from rede import SENHA, enviar, programa, receber

PASTA = Path(__file__).parent / "static"
PORTA = int(os.environ.get("PORT", 8000))
CHAVE = os.environ.get("CHAVE_TELAO") or secrets.token_urlsafe(6)
URL_PUBLICA = os.environ.get("URL_PUBLICA", "").rstrip("/")
TEMPOS = {"decisao": 45, "turma": 8, "revelacao": 22, "ranking": 12}

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.mount("/static", StaticFiles(directory=PASTA), name="static")
estudio, reportagem = Redacao(), Reportagem()
for programa_ao_vivo in (estudio, reportagem):
    app.include_router(criar_rotas(CHAVE, programa_ao_vivo))


vistos = set()  # aparelhos que já chegaram ao servidor, para diagnosticar o Wi-Fi


@app.middleware("http")
async def sempre_atual(request, call_next):
    # O navegador confere se mudou antes de reusar: evita mostrar herói antigo.
    ip = request.client.host if request.client else ""
    if ip not in vistos and ip not in ("127.0.0.1", ip_local()):
        vistos.add(ip)
        print(f"  Aparelho conectado: {ip}", flush=True)
    resposta = await call_next(request)
    # Os desenhos mudam pouco: valem 5 min direto do aparelho, o que poupa o Wi-Fi da sala.
    heroi = request.url.path.startswith("/static/herois/")
    resposta.headers["Cache-Control"] = "max-age=300, stale-while-revalidate=86400" if heroi else "no-cache"
    return resposta


class Sala:
    def __init__(self):
        self.jogo = Jogo()
        self.teloes = set()
        self.automatico = True
        self.versao = "d"  # último telão aberto: d (De Olho no Bolso), p (Plantão do Bolso) ou o jogo em o, a, b, c
        self.fim = None
        self.relogio = None


sala = Sala()
JOGOS = (reportagem.p, estudio.p, sala.jogo)
for _jogo in JOGOS:
    _jogo.irmas = [outro for outro in JOGOS if outro is not _jogo]


def ip_local():
    with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
        try:
            s.connect(("192.0.2.1", 80))  # só escolhe a interface; não envia nada
            return s.getsockname()[0]
        except OSError:
            return "127.0.0.1"


def endereco(request):
    if URL_PUBLICA:
        return URL_PUBLICA
    if request.url.hostname in ("localhost", "127.0.0.1"):
        return f"http://{ip_local()}:{PORTA}"
    return str(request.base_url).rstrip("/")


# ---------- estado enviado às telas ----------
def estado_base():
    jogo = sala.jogo
    e = {"tipo": "estado", "fase": jogo.fase, "rodada": jogo.rodada + 1, "rodadas": len(RODADAS),
         "ativos": ATIVOS, "saldoInicial": SALDO_INICIAL,
         "restante": max(0, sala.fim - time.monotonic()) if sala.fim else None}
    if jogo.rodada >= 0 and jogo.fase != "final":
        r = RODADAS[jogo.rodada]
        e["manchete"], e["pista"] = r["manchete"], r["pista"]
        if jogo.fase in ("revelacao", "ranking"):
            e.update(ano=r["ano"], retornos=r["retornos"], licao=r["licao"], imprevisto=r.get("imprevisto"))
    return e


def estado_telao():
    jogo = sala.jogo
    js = jogo.jogadores.values()
    e = estado_base()
    e.update(automatico=sala.automatico, total=len(js), maximo=MAX_JOGADORES,
             online=sum(bool(j.conexoes) for j in js),
             confirmados=sum(j.confirmou and bool(j.conexoes) for j in js))
    if jogo.fase == "lobby":
        e["jogadores"] = [j.publico() for j in js if j.heroi is not None]
    if jogo.fase == "decisao":
        e["votantes"] = [{"heroi": j.heroi, "nome": j.nome, "votou": j.confirmou} for j in js if j.conexoes]
    if jogo.fase == "turma":
        e["divisao"] = jogo.divisao_turma()
    if jogo.fase in ("ranking", "final"):
        e["ranking"] = [{**j.publico(), "patrimonio": j.patrimonio, "posicao": j.posicao,
                         "anterior": j.posicao_anterior} for j in jogo.ranking()[:10]]
    if jogo.fase == "final":
        e["premios"] = jogo.premios()
    return e


def estado_jogador(j, base):
    e = {**base, "eu": {**j.publico(), "patrimonio": j.patrimonio, "carteira": j.carteira,
                        "confirmou": j.confirmou}, "total": len(sala.jogo.jogadores)}
    if sala.jogo.fase == "lobby":
        e["ocupados"] = sala.jogo.ocupados()
    if sala.jogo.fase in ("revelacao", "ranking", "final"):
        e["eu"]["resultado"] = j.resultado
        e["eu"]["posicao"] = j.posicao
    if sala.jogo.fase == "final":
        e["eu"]["premios"] = [p for p in sala.jogo.premios() if p["jogador"]["heroi"] == j.heroi]
    return e


async def avisar_teloes():
    e = estado_telao()
    await asyncio.gather(*(enviar(ws, e) for ws in list(sala.teloes)))


async def avisar_jogador(j):
    e = estado_jogador(j, estado_base())
    await asyncio.gather(*(enviar(ws, e) for ws in list(j.conexoes)))


async def avisar_ocupados():
    m = {"tipo": "ocupados", "ocupados": sala.jogo.ocupados()}
    await asyncio.gather(avisar_teloes(), *(
        enviar(ws, m) for j in sala.jogo.jogadores.values() for ws in list(j.conexoes)))


async def avisar_todos():
    base = estado_base()
    envios = [enviar(ws, estado_jogador(j, base))
              for j in sala.jogo.jogadores.values() for ws in list(j.conexoes)]
    await asyncio.gather(avisar_teloes(), *envios)


# ---------- relógio ----------
def armar_relogio(segundos=None):
    """Programa o avanço da fase. A decisão sempre tem tempo; o resto, só no automático."""
    if sala.relogio and sala.relogio is not asyncio.current_task():
        sala.relogio.cancel()
    sala.relogio, sala.fim = None, None
    fase = sala.jogo.fase
    if segundos or fase in TEMPOS and (fase == "decisao" or sala.automatico):
        segundos = segundos or TEMPOS[fase]
        sala.fim = time.monotonic() + segundos
        sala.relogio = asyncio.create_task(esperar(segundos))


async def esperar(segundos):
    await asyncio.sleep(segundos)
    await avancar()


async def avancar():
    sala.jogo.avancar()
    armar_relogio()
    await avisar_todos()


# ---------- páginas ----------
VERSOES = ("o", "a", "b", "c")


@app.get("/")
def entrada(request: Request):
    """Quem digita só o endereço vai para o visual do telão em uso."""
    consulta = f"?{request.url.query}" if request.url.query else ""
    return RedirectResponse(f"/{sala.versao}{consulta}", 307)


async def trocar_programa(versao):
    """Os celulares acompanham o último telão aberto."""
    sala.versao = versao
    programa["pagina"] = f"/{versao}"
    m = {"tipo": "ir", "para": programa["pagina"]}
    await asyncio.gather(*(enviar(ws, m) for jogo in JOGOS
                           for j in jogo.jogadores.values() for ws in list(j.conexoes)))


def pagina_telao(arquivo):
    resposta = FileResponse(PASTA / arquivo)
    resposta.set_cookie("telao", CHAVE, httponly=True, samesite="strict")
    return resposta


def conferir(chave):
    if not secrets.compare_digest(chave.encode(), CHAVE.encode()):
        raise HTTPException(403, "Use o link do telão que aparece no terminal.")


@app.get("/plantao")
async def telao_plantao(chave: str = ""):
    conferir(chave)
    await trocar_programa("p")
    return pagina_telao("plantao-telao.html")


@app.get("/p")
def celular_plantao():
    return FileResponse(PASTA / "plantao-celular.html")


@app.get("/deolho")
async def telao_deolho(chave: str = ""):
    conferir(chave)
    await trocar_programa("d")
    return pagina_telao("deolho-telao.html")


@app.get("/d")
def celular_deolho():
    return FileResponse(PASTA / "deolho-celular.html")


@app.get("/telao")
async def telao(chave: str = "", versao: str = ""):
    conferir(chave)
    # versao=a, b ou c abre um visual alternativo; sem ela, o original.
    await trocar_programa(versao if versao in VERSOES else "o")
    return pagina_telao("telao.html" if sala.versao == "o" else f"telao-{sala.versao}.html")


@app.get("/herois")
def herois():
    return [{"heroi": i, "nome": n, "frase": f} for i, (n, f, _) in enumerate(HEROIS)]


def no_telao(request):
    """A senha só sai para o navegador que abriu o telão com a chave."""
    return secrets.compare_digest(request.cookies.get("telao", "").encode(), CHAVE.encode())


@app.get("/endereco")
def ver_endereco(request: Request):
    curto = endereco(request).removeprefix("http://")
    return {"url": curto, "senha": SENHA} if no_telao(request) else {"url": curto}


@app.get("/qr.svg")
def qr(request: Request, borda: int = 2, versao: str = ""):
    # Leva ao celular com o mesmo visual do telão. No QR do telão a senha vai junto, e a pessoa entra direto;
    # para quem abrir a imagem sem a chave, o QR sai sem a senha.
    destino = endereco(request) + (f"/{versao}" if versao in (*VERSOES, "p", "d") else "")
    if no_telao(request):
        destino += ("" if versao in (*VERSOES, "p", "d") else "/") + f"?s={SENHA}"
    svg = segno.make(destino, error="m").svg_inline(scale=8, border=max(0, min(borda, 8)), light="#fff")
    svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1) if "xmlns" not in svg else svg
    return Response(svg, media_type="image/svg+xml")


@app.get("/{versao}")
def celular(versao: str):
    if len(versao) == 4 and versao.isdigit():  # endereço digitado com a senha no fim
        return RedirectResponse(f"/{sala.versao}?s={versao}", 307)
    if versao not in VERSOES:
        raise HTTPException(404)
    html = (PASTA / "celular.html").read_text(encoding="utf-8")
    extra = "" if versao == "o" else f'<link rel="stylesheet" href="/static/celular-{versao}.css">'
    if versao == "c":
        extra += '<script src="/static/caderno.js"></script>'
    return HTMLResponse(html.replace("<!--tema-->", extra).replace("<body>", f'<body data-tema="{versao}">', 1))


# ---------- websockets ----------
@app.websocket("/ws/telao")
async def ws_telao(ws: WebSocket, chave: str = ""):
    await ws.accept()
    if not secrets.compare_digest(chave.encode(), CHAVE.encode()):
        await ws.close(4403)
        return
    sala.teloes.add(ws)
    try:
        await enviar(ws, estado_telao())
        while True:
            m = await ws.receive_json()
            acao = m.get("acao") if isinstance(m, dict) else None
            if acao == "oi":
                await enviar(ws, {"tipo": "oi"})
            if acao == "avancar":
                # A fase vem junto para um clique duplo não pular duas telas.
                if m.get("fase") == sala.jogo.fase:
                    try:
                        await avancar()
                    except ErroJogo as erro:
                        await enviar(ws, {"tipo": "erro", "texto": str(erro)})
            elif acao == "automatico":
                sala.automatico = not sala.automatico
                if sala.jogo.fase != "decisao":
                    armar_relogio()
                await avisar_todos()
            elif acao == "reiniciar":
                sala.jogo.reiniciar()
                armar_relogio()
                await avisar_todos()
            elif acao == "remover" and sala.jogo.fase == "lobby":
                j = sala.jogo.remover(m.get("heroi"))
                if j:
                    for c in list(j.conexoes):
                        await enviar(c, {"tipo": "removido"})
                    await avisar_ocupados()
    except (WebSocketDisconnect, ValueError, RuntimeError):
        pass
    finally:
        sala.teloes.discard(ws)


@app.websocket("/ws/jogador")
async def ws_jogador(ws: WebSocket, token: str = "", codigo: str = ""):
    j = await receber(ws, sala.jogo, token, codigo)
    if not j:
        return
    try:
        await avisar_jogador(j)
        await avisar_teloes()
        while True:
            m = await ws.receive_json()
            if isinstance(m, dict) and m.get("acao") == "oi":  # celular que acordou confere a conexão
                await enviar(ws, {"tipo": "oi"})
            if not isinstance(m, dict) or j.token not in sala.jogo.jogadores:
                continue
            if m.get("acao") == "escolher":
                if sala.jogo.escolher_heroi(j, m.get("heroi")):
                    await avisar_jogador(j)
                    await avisar_ocupados()
                elif sala.jogo.fase == "lobby":
                    await enviar(ws, {"tipo": "ocupado", "ocupados": sala.jogo.ocupados()})
            elif m.get("acao") == "investir":
                if sala.jogo.investir(j, m.get("carteira"), m.get("confirmar")) and j.confirmou:
                    # Sem await antes deste teste: só a última confirmação fecha a rodada.
                    if sala.jogo.todos_confirmaram():
                        armar_relogio(2)  # tempo de ver o último herói sair de cena
                    await avisar_jogador(j)
                    await avisar_teloes()
    except (WebSocketDisconnect, ValueError, RuntimeError):
        pass
    finally:
        j.conexoes.discard(ws)
        await avisar_teloes()


if __name__ == "__main__":
    # No Docker, o endereço de dentro do contêiner não serve para ninguém: o certo é o do NAS.
    NO_DOCKER = Path("/.dockerenv").exists()
    TELAO = URL_PUBLICA or f"http://{'IP-DO-NAS' if NO_DOCKER else 'localhost'}:{PORTA}"
    print(f"\n  DE OLHO NO BOLSO (telão, só para você): {TELAO}/deolho?chave={CHAVE}")
    print(f"  PLANTÃO DO BOLSO (telão):               {TELAO}/plantao?chave={CHAVE}")
    print(f"  JOGO DE INVESTIMENTOS (telão):          {TELAO}/telao?chave={CHAVE}&versao=a")
    print(f"  CELULARES:                              {TELAO if URL_PUBLICA or NO_DOCKER else f'http://{ip_local()}:{PORTA}'}")
    print(f"  SENHA DA SALA:                          {SENHA}\n", flush=True)
    uvicorn.run(app, host="0.0.0.0", port=PORTA, log_level="warning",
                proxy_headers=True, forwarded_allow_ips="*")
