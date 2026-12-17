"""Conexões dos programas ao vivo: cada um com a sua sala. Cada programa define o que o telão e os celulares recebem."""
import asyncio
import time

from fastapi import APIRouter, WebSocket, WebSocketDisconnect

from jogo import MAX_JOGADORES, ErroJogo
from programa import Programa
from rede import enviar, receber

FOLGA = 3  # segundos para mudar de ideia depois que todos responderam


class Estudio:
    regras = Programa
    com_tempo = ()  # fases que têm relógio mesmo com o avanço pausado

    def __init__(self):
        self.p = self.regras()
        self.teloes = set()
        self.automatico = True
        self.fim = self.relogio = None

    # ---------- estado ----------
    def restante(self):
        return max(0, self.fim - time.monotonic()) if self.fim else None

    def base(self):
        raise NotImplementedError

    def telao(self):
        p = self.p
        js = p.jogadores.values()
        online = [j for j in js if j.conexoes]
        e = {**self.base(), "automatico": self.automatico, "total": len(js), "maximo": MAX_JOGADORES, "online": len(online)}
        if p.fase == "lobby":
            e["jogadores"] = [j.publico() for j in js if j.heroi is not None]
        if p.fase in p.perguntas:
            e["confirmados"] = sum(p.confirmou(j) for j in online)
            e["votantes"] = [{"heroi": j.heroi, "nome": j.nome, "votou": p.confirmou(j), "lado": p.lado(j)} for j in online]  # quem; o quê, só quando é à vista
        if p.fase != "lobby":  # a turma fica em cena o programa todo: quem está, nunca o que respondeu
            e["turma"] = e.get("votantes") or [j.publico() for j in online]
        return e

    def celular(self, j, base):
        raise NotImplementedError

    # ---------- avisos ----------
    async def avisar_teloes(self):
        e = self.telao()
        await asyncio.gather(*(enviar(ws, e) for ws in list(self.teloes)))

    async def avisar_jogador(self, j):
        e = self.celular(j, self.base())
        await asyncio.gather(*(enviar(ws, e) for ws in list(j.conexoes)))

    async def avisar_ocupados(self):
        m = {"tipo": "ocupados", "ocupados": self.p.ocupados()}
        await asyncio.gather(self.avisar_teloes(), *(
            enviar(ws, m) for j in self.p.jogadores.values() for ws in list(j.conexoes)))

    async def avisar_todos(self):
        base = self.base()
        envios = [enviar(ws, self.celular(j, base)) for j in self.p.jogadores.values() for ws in list(j.conexoes)]
        await asyncio.gather(self.avisar_teloes(), *envios)

    # ---------- relógio ----------
    def armar(self, segundos=None):
        if self.relogio and self.relogio is not asyncio.current_task():
            self.relogio.cancel()
        self.relogio = self.fim = None
        segundos = segundos or self.p.segundos
        if segundos and (self.automatico or self.p.fase in self.com_tempo):
            self.fim = time.monotonic() + segundos
            self.relogio = asyncio.create_task(self._esperar(segundos))

    async def _esperar(self, segundos):
        await asyncio.sleep(segundos)
        await self.avancar()

    async def avancar(self):
        self.p.avancar()
        self.armar()
        await self.avisar_todos()


def criar_rotas(caminho, estudio, salas, do_participante):
    """estudio: diz qual programa da sala atende neste caminho."""
    rotas = APIRouter()

    @rotas.websocket(caminho + "/telao")
    async def ws_telao(ws: WebSocket, chave: str = ""):
        await ws.accept()
        sala = salas.get(chave)
        if not sala:
            await ws.close(4403)
            return
        est = estudio(sala)
        sala.tocar()
        est.teloes.add(ws)
        try:
            await enviar(ws, est.telao())
            while True:
                m = await ws.receive_json()
                acao = m.get("acao") if isinstance(m, dict) else None
                if acao == "oi":
                    await enviar(ws, {"tipo": "oi"})
                if acao == "avancar" and m.get("rodada") == est.p.passo:  # clique duplo não pula duas telas
                    try:
                        if "duracao" in m:
                            est.p.escolher_duracao(m["duracao"])
                        await est.avancar()
                    except ErroJogo as erro:
                        await enviar(ws, {"tipo": "erro", "texto": str(erro)})
                elif acao == "automatico":
                    est.automatico = not est.automatico
                    if est.p.fase not in est.com_tempo:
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

    @rotas.websocket(caminho + "/jogador")
    async def ws_jogador(ws: WebSocket, token: str = "", codigo: str = ""):
        sala = do_participante(token, codigo)
        est = estudio(sala) if sala else None
        j = await receber(ws, sala, est and est.p, token, codigo)
        if not j:
            return
        try:
            await est.avisar_jogador(j)
            await est.avisar_teloes()
            while True:
                m = await ws.receive_json()
                if isinstance(m, dict) and m.get("acao") == "oi":
                    await enviar(ws, {"tipo": "oi"})
                if not isinstance(m, dict) or j.token not in est.p.jogadores:
                    continue
                if m.get("acao") == "escolher":
                    if est.p.escolher_heroi(j, m.get("heroi")):
                        await est.avisar_jogador(j)
                        await est.avisar_ocupados()
                    elif est.p.fase == "lobby":
                        await enviar(ws, {"tipo": "ocupado", "ocupados": est.p.ocupados()})
                elif m.get("acao") == "responder" and est.p.responder(j, m.get("rodada"), m.get("valor"), bool(m.get("confirmar"))):
                    if est.p.todos_responderam() and est.fim and est.fim - time.monotonic() > FOLGA:
                        est.armar(FOLGA)
                        await est.avisar_todos()
                    else:
                        await est.avisar_jogador(j)
                        await est.avisar_teloes()
        except (WebSocketDisconnect, ValueError, RuntimeError):
            pass
        finally:
            j.conexoes.discard(ws)
            sala.tocar()
            await est.avisar_teloes()

    return rotas
