"""O que o telão e os celulares recebem no jogo de investimentos, e o relógio das rodadas."""
import asyncio
import time

from conteudo import ATIVOS, RODADAS
from jogo import MAX_JOGADORES, SALDO_INICIAL, Jogo
from rede import enviar

TEMPOS = {"decisao": 45, "turma": 8, "revelacao": 22, "ranking": 12}


class Mercado:
    def __init__(self):
        self.p = Jogo()
        self.teloes = set()
        self.automatico = True
        self.fim = self.relogio = None

    # ---------- estado ----------
    def base(self):
        jogo = self.p
        e = {"tipo": "estado", "fase": jogo.fase, "rodada": jogo.rodada + 1, "rodadas": len(RODADAS),
             "ativos": ATIVOS, "saldoInicial": SALDO_INICIAL,
             "restante": max(0, self.fim - time.monotonic()) if self.fim else None}
        if jogo.rodada >= 0 and jogo.fase != "final":
            r = RODADAS[jogo.rodada]
            e["manchete"], e["pista"] = r["manchete"], r["pista"]
            if jogo.fase in ("revelacao", "ranking"):
                e.update(ano=r["ano"], retornos=r["retornos"], licao=r["licao"], imprevisto=r.get("imprevisto"))
        return e

    def telao(self):
        jogo = self.p
        js = jogo.jogadores.values()
        e = self.base()
        e.update(automatico=self.automatico, total=len(js), maximo=MAX_JOGADORES,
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

    def celular(self, j, base):
        jogo = self.p
        e = {**base, "eu": {**j.publico(), "patrimonio": j.patrimonio, "carteira": j.carteira,
                            "confirmou": j.confirmou}, "total": len(jogo.jogadores)}
        if jogo.fase == "lobby":
            e["ocupados"] = jogo.ocupados()
        if jogo.fase in ("revelacao", "ranking", "final"):
            e["eu"]["resultado"] = j.resultado
            e["eu"]["posicao"] = j.posicao
        if jogo.fase == "final":
            e["eu"]["premios"] = [p for p in jogo.premios() if p["jogador"]["heroi"] == j.heroi]
        return e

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
        """Programa o avanço da fase. A decisão sempre tem tempo; o resto, só no automático."""
        if self.relogio and self.relogio is not asyncio.current_task():
            self.relogio.cancel()
        self.relogio = self.fim = None
        fase = self.p.fase
        if segundos or fase in TEMPOS and (fase == "decisao" or self.automatico):
            segundos = segundos or TEMPOS[fase]
            self.fim = time.monotonic() + segundos
            self.relogio = asyncio.create_task(self._esperar(segundos))

    async def _esperar(self, segundos):
        await asyncio.sleep(segundos)
        await self.avancar()

    async def avancar(self):
        self.p.avancar()
        self.armar()
        await self.avisar_todos()
