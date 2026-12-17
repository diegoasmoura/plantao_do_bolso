"""Regras do Plantão do Bolso, sem nada de rede."""
import math
import random
from collections import Counter

from perguntas import ABERTURA, COMPROMISSO, DURACOES, RODADAS
from programa import Programa

POR_MESA = 5
SEGUNDOS = {"fato": 25, "conta": 35, "sobre": 25, "dilema": 25}
BANCO = [{**q, "rodada": r} for r, rodada in enumerate(RODADAS) for q in rodada["perguntas"]]


def montar_passos(duracao):
    """Cada passo: (fase, número, segundos). O número é o da pergunta no BANCO ou o da rodada."""
    d = DURACOES[duracao]
    passos = [("abertura", 0, 20)]
    for r in range(len(RODADAS)):
        passos.append(("noticia", r, 15))
        for n, q in enumerate(BANCO):
            if q["rodada"] == r and q["entra"] <= d["nivel"]:
                passos += [("pergunta", n, SEGUNDOS[q["tipo"]]), ("resultado", n, 15)]
        if d["conversas"]:
            passos.append(("conversa", r, 60))
    if d["mesas"]:
        passos += [("mesas", 0, 75), ("missao", 0, 90)]
    return passos + [("compromisso", 0, 25), ("fim", 0, None)]


PASSOS = {d: montar_passos(d) for d in DURACOES}


def ficha(duracao):
    """O que o telão mostra na hora de escolher a duração. O tempo é o máximo: se todos respondem antes, anda antes."""
    passos = PASSOS[duracao]
    return {"id": duracao, "nome": DURACOES[duracao]["nome"], "resumo": DURACOES[duracao]["resumo"],
            "minutos": math.ceil(sum(s or 0 for _, _, s in passos) / 60),
            "perguntas": sum(f in ("pergunta", "compromisso") for f, _, _ in passos)}


class Plantao(Programa):
    perguntas = ("abertura", "pergunta", "compromisso")

    def _limpar(self):
        super()._limpar()
        self.duracao = "rapida"
        self.resultado = self.final = None
        self.soma = None  # estimativa até agora, em %

    @property
    def passos(self):
        return PASSOS[self.duracao]

    def escolher_duracao(self, duracao):
        if self.fase == "lobby" and duracao in PASSOS:
            self.duracao = duracao

    @property
    def atual(self):
        """A pergunta no ar, com texto e opções."""
        return {"abertura": ABERTURA, "compromisso": COMPROMISSO}.get(self.fase) or BANCO[self.numero]

    def quantas_opcoes(self):
        return len(self.atual["opcoes"])

    def lado(self, j):
        """A plataforma de cada herói, sempre à vista."""
        if self.fase not in (*self.perguntas, "resultado"):
            return None
        return self.resposta(j, "pergunta" if self.fase == "resultado" else None)

    def entrar(self, token=None):
        j = super().entrar(token)
        if j.mesa is None and any(p.mesa for p in self.jogadores.values()):  # chegou depois da divisão
            ocupacao = Counter(p.mesa for p in self.jogadores.values() if p.mesa)
            j.mesa = min(ocupacao, key=ocupacao.get)
        return j

    # ---------- resultados ----------
    def estimativa(self, vale=lambda q: True):
        """Quanto a turma já sabe, em %: respostas que somam ponto sobre as respostas dadas. None sem respostas."""
        dadas = [v == BANCO[n]["ponto"] for j in self.jogadores.values() for (f, n), v in j.respostas.items()
                 if f == "pergunta" and BANCO[n]["ponto"] is not None and vale(BANCO[n])]
        return round(sum(dadas) * 100 / len(dadas)) if dadas else None

    def _preparar_resultado(self):
        q, c = self.atual, self._contar("pergunta")
        total = sum(c.values())
        self.soma = self.estimativa()
        self.resultado = {"pct": None, "ponto": q["ponto"], "soma": self.soma}
        if not total:
            self.resultado["manchete"] = "Silêncio no estúdio: nem o boato quis comentar"
            return
        a = c[0] * 100 / total
        self.resultado["pct"] = [round(a), 100 - round(a)]
        if q["tipo"] in ("sobre", "dilema"):
            self.resultado["manchete"] = "Opinião rachada: nem o grupo da família discorda tanto" if c[0] == c[1] else q["manchetes"][c[1] > c[0]]
            return
        certos = c[q["certa"]] * 100 / total
        self.resultado["manchete"] = ("Unânime: turma dá aula ao vivo" if certos == 100 else "Turma checa a fonte e acerta" if certos >= 60
                                      else "Por um fio, com direito a VAR" if certos > 50 else "Empate técnico: até a calculadora pediu um tempo" if certos == 50
                                      else "O boato levou esta. Cabe recurso na aula" if certos >= 25 else "Pegadinha do dia: ela pegou quase todo mundo")

    def _preparar_fim(self):
        """Estimativa final: sempre da turma inteira, nunca de um herói."""
        geral = self.estimativa()
        temas = [{"nome": r["nome"], "pct": p, "passo": r["passo"]} for i, r in enumerate(RODADAS)
                 if (p := self.estimativa(lambda q, i=i: q["rodada"] == i)) is not None]
        if geral is None:
            self.final = None
            return
        fraco = min(temas, key=lambda t: t["pct"])
        self.final = {"geral": geral, "temas": [{"nome": t["nome"], "pct": t["pct"]} for t in temas], "passo": fraco["passo"],
                      "acertos": self.estimativa(lambda q: q["tipo"] != "sobre"), "conhece": self.estimativa(lambda q: q["tipo"] == "sobre"),
                      "manchete": ("Turma pronta para dar entrevista" if geral >= 80 else "Turma sabe bem mais do que o boleto imagina" if geral >= 60
                                   else "Meio caminho andado, e de tênis novo" if geral >= 40 else "A estreia foi hoje: agora cada número conta")}

    def _preparar_mesas(self):
        presentes = [j for j in self.jogadores.values() if j.conexoes or j.respostas]
        random.shuffle(presentes)
        mesas = max(1, math.ceil(len(presentes) / POR_MESA))
        for i, j in enumerate(presentes):
            j.mesa = i % mesas + 1

    def mesas(self):
        grupos = {}
        for j in self.jogadores.values():
            if j.mesa:
                grupos.setdefault(j.mesa, []).append({"heroi": j.heroi, "nome": j.nome})
        return [{"mesa": m, "herois": sorted(grupos[m], key=lambda h: h["heroi"])} for m in sorted(grupos)]
