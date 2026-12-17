"""Servidor do De Olho no Bolso, do Plantão do Bolso e do jogo de investimentos. Rode com: python servidor.py"""
import hashlib
import os
import re
import socket
from pathlib import Path

import segno
import uvicorn
from fastapi import Body, FastAPI, HTTPException, Request, WebSocket, WebSocketDisconnect
from fastapi.responses import HTMLResponse, RedirectResponse, Response
from fastapi.staticfiles import StaticFiles

from conteudo import HEROIS
from estudio_rede import criar_rotas
from jogo import ErroJogo
from rede import enviar, receber
from salas import criar, da_senha, do_participante, encerrar, salas

PASTA = Path(__file__).parent / "static"
PORTA = int(os.environ.get("PORT", 8000))
URL_PUBLICA = os.environ.get("URL_PUBLICA", "").rstrip("/")
# Opcional: uma sala que sempre existe, com chave e senha conhecidas (favoritos e testes).
CHAVE_FIXA, SENHA_FIXA = os.environ.get("CHAVE_TELAO"), os.environ.get("SENHA_SALA")
if CHAVE_FIXA and SENHA_FIXA:
    criar("p", CHAVE_FIXA, SENHA_FIXA)

app = FastAPI(docs_url=None, redoc_url=None, openapi_url=None)
app.mount("/static", StaticFiles(directory=PASTA), name="static")
app.include_router(criar_rotas("/ws/plantao", lambda s: s.plantao, salas, do_participante))
app.include_router(criar_rotas("/ws/deolho", lambda s: s.deolho, salas, do_participante))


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
    resposta.headers["Referrer-Policy"] = "no-referrer"  # o link do telão leva a chave
    return resposta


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


# A marca muda quando qualquer CSS ou JS muda: o endereço novo impede o navegador e a Cloudflare de misturar versões.
MARCA = hashlib.sha256(b"".join(a.read_bytes() for a in sorted(PASTA.iterdir()) if a.suffix in (".css", ".js"))).hexdigest()[:10]


def pagina(arquivo, ajustar=lambda html: html):
    html = ajustar((PASTA / arquivo).read_text(encoding="utf-8"))
    return HTMLResponse(re.sub(r'(/static/[\w-]+\.(?:css|js))"', rf'\1?v={MARCA}"', html))


# ---------- entrada e salas ----------
VERSOES = ("o", "a", "b", "c")
TELOES = {"p": "/plantao", "d": "/deolho"}


def link_telao(sala):
    if sala.versao in TELOES:
        return f"{TELOES[sala.versao]}?chave={sala.chave}"
    return f"/telao?chave={sala.chave}" + ("" if sala.versao == "o" else f"&versao={sala.versao}")


def ficha(sala):
    return {**sala.resumo(), "telao": link_telao(sala)}


@app.get("/")
def inicio():
    """Tela principal: abre o telão do Plantão numa sala nova, ou na que este navegador já tinha."""
    return pagina("inicio.html")


@app.post("/salas")
async def nova_sala(versao: str = Body("p", embed=True)):
    if versao not in (*VERSOES, *TELOES):
        raise HTTPException(422, "Programa desconhecido.")
    sala = criar(versao)
    if not sala:
        raise HTTPException(503, "Todas as salas estão em uso. Tente de novo em alguns minutos.")
    return ficha(sala)


@app.post("/salas/minhas")
async def minhas_salas(chaves: list[str] = Body(embed=True, max_length=50)):
    """Quem tem a chave vê a sala. Não há lista de todas."""
    return [ficha(salas[c]) for c in chaves if c in salas]


@app.post("/salas/encerrar")
async def encerrar_sala(chave: str = Body(embed=True)):
    if chave in salas and not salas[chave].fixa:
        await encerrar(salas[chave])
    return {"ok": True}


# ---------- páginas ----------
async def abrir_telao(chave, versao, arquivo):
    sala = salas.get(chave)
    if not sala:
        return RedirectResponse("/?encerrada=1" if chave else "/", 303)
    await sala.trocar_programa(versao)
    return pagina(arquivo)


@app.get("/plantao")
async def telao_plantao(chave: str = ""):
    return await abrir_telao(chave, "p", "plantao-telao.html")


@app.get("/deolho")
async def telao_deolho(chave: str = ""):
    return await abrir_telao(chave, "d", "deolho-telao.html")


@app.get("/telao")
async def telao(chave: str = "", versao: str = ""):
    # versao=a, b ou c abre um visual alternativo; sem ela, o original.
    versao = versao if versao in VERSOES else "o"
    return await abrir_telao(chave, versao, "telao.html" if versao == "o" else f"telao-{versao}.html")


@app.get("/p")
def celular_plantao():
    return pagina("plantao-celular.html")


@app.get("/d")
def celular_deolho():
    return pagina("deolho-celular.html")


@app.get("/herois")
def herois():
    return [{"heroi": i, "nome": n, "frase": f} for i, (n, f, _) in enumerate(HEROIS)]


def da_chave(chave):
    """A senha só sai para quem tem a chave do telão da sala."""
    if chave not in salas:
        raise HTTPException(403, "Esta sala não existe mais.")
    return salas[chave]


@app.get("/endereco")
def ver_endereco(request: Request, chave: str = ""):
    sala = da_chave(chave)
    return {"url": endereco(request).removeprefix("https://").removeprefix("http://"), "senha": sala.senha}


@app.get("/qr.svg")
def qr(request: Request, chave: str = "", borda: int = 2, versao: str = ""):
    # Leva ao celular com o mesmo visual do telão, já com a senha: a pessoa entra direto nesta sala.
    sala = da_chave(chave)
    destino = f"{endereco(request)}/{versao if versao in (*VERSOES, *TELOES) else sala.versao}?s={sala.senha}"
    svg = segno.make(destino, error="m").svg_inline(scale=8, border=max(0, min(borda, 8)), light="#fff")
    svg = svg.replace("<svg ", '<svg xmlns="http://www.w3.org/2000/svg" ', 1) if "xmlns" not in svg else svg
    return Response(svg, media_type="image/svg+xml")


@app.get("/{versao}")
def celular(versao: str, teste: str = ""):
    if len(versao) == 4 and versao.isdigit():  # endereço digitado com a senha no fim
        sala = da_senha(versao)
        return RedirectResponse(f"{sala.pagina if sala else '/p'}?s={versao}{'&teste=1' if teste else ''}", 307)
    if versao not in VERSOES:
        raise HTTPException(404)
    extra = "" if versao == "o" else f'<link rel="stylesheet" href="/static/celular-{versao}.css">'
    if versao == "c":
        extra += '<script src="/static/caderno.js"></script>'
    return pagina("celular.html", lambda html: html.replace("<!--tema-->", extra).replace("<body>", f'<body data-tema="{versao}">', 1))


# ---------- websockets do jogo de investimentos ----------
@app.websocket("/ws/telao")
async def ws_telao(ws: WebSocket, chave: str = ""):
    await ws.accept()
    sala = salas.get(chave)
    if not sala:
        await ws.close(4403)
        return
    est = sala.mercado
    est.teloes.add(ws)
    sala.tocar()
    try:
        await enviar(ws, est.telao())
        while True:
            m = await ws.receive_json()
            acao = m.get("acao") if isinstance(m, dict) else None
            if acao == "oi":
                await enviar(ws, {"tipo": "oi"})
            if acao == "avancar":
                # A fase vem junto para um clique duplo não pular duas telas.
                if m.get("fase") == est.p.fase:
                    try:
                        await est.avancar()
                    except ErroJogo as erro:
                        await enviar(ws, {"tipo": "erro", "texto": str(erro)})
            elif acao == "automatico":
                est.automatico = not est.automatico
                if est.p.fase != "decisao":
                    est.armar()
                await est.avisar_todos()
            elif acao == "reiniciar":
                est.p.reiniciar()
                est.armar()
                await est.avisar_todos()
            elif acao == "remover" and est.p.fase == "lobby":
                j = est.p.remover(m.get("heroi"))
                if j:
                    for c in list(j.conexoes):
                        await enviar(c, {"tipo": "removido"})
                    await est.avisar_ocupados()
    except (WebSocketDisconnect, ValueError, RuntimeError):
        pass
    finally:
        est.teloes.discard(ws)
        sala.tocar()


@app.websocket("/ws/jogador")
async def ws_jogador(ws: WebSocket, token: str = "", codigo: str = ""):
    sala = do_participante(token, codigo)
    est = sala and sala.mercado
    j = await receber(ws, sala, est and est.p, token, codigo)
    if not j:
        return
    try:
        await est.avisar_jogador(j)
        await est.avisar_teloes()
        while True:
            m = await ws.receive_json()
            if isinstance(m, dict) and m.get("acao") == "oi":  # celular que acordou confere a conexão
                await enviar(ws, {"tipo": "oi"})
            if not isinstance(m, dict) or j.token not in est.p.jogadores:
                continue
            if m.get("acao") == "escolher":
                if est.p.escolher_heroi(j, m.get("heroi")):
                    await est.avisar_jogador(j)
                    await est.avisar_ocupados()
                elif est.p.fase == "lobby":
                    await enviar(ws, {"tipo": "ocupado", "ocupados": est.p.ocupados()})
            elif m.get("acao") == "investir":
                if est.p.investir(j, m.get("carteira"), m.get("confirmar")) and j.confirmou:
                    # Sem await antes deste teste: só a última confirmação fecha a rodada.
                    if est.p.todos_confirmaram():
                        est.armar(2)  # tempo de ver o último herói sair de cena
                    await est.avisar_jogador(j)
                    await est.avisar_teloes()
    except (WebSocketDisconnect, ValueError, RuntimeError):
        pass
    finally:
        j.conexoes.discard(ws)
        sala.tocar()
        await est.avisar_teloes()


if __name__ == "__main__":
    # No Docker, o endereço de dentro do contêiner não serve para ninguém: o certo é o do NAS.
    NO_DOCKER = Path("/.dockerenv").exists()
    maquina = "IP-DO-NAS" if NO_DOCKER else ip_local()
    print(f"\n  TELA PRINCIPAL: {URL_PUBLICA or f'http://{maquina}:{PORTA}'}")
    print("  Abre o telão já com uma sala. Cada sala tem o seu QR code.\n", flush=True)
    uvicorn.run(app, host="0.0.0.0", port=PORTA, log_level="warning",
                proxy_headers=True, forwarded_allow_ips="*")
