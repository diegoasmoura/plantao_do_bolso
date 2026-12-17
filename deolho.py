"""Regras do De Olho no Bolso, sem nada de rede."""
import time
from collections import Counter

from programa import MINIMO, Pessoa, Programa, fatias
from reportagem import LUGARES, MANCHETES_DESAFIO, NENHUMA_RESPOSTA, POUCAS_RESPOSTAS

PASSOS = [("abertura", 0, 25)]
for _n, _l in enumerate(LUGARES):
    PASSOS += [(fase, _n, s) for fase, s in zip(("espelho", "espelho_r", "desafio", "desafio_r"), _l["tempos"])]
    if _n == len(LUGARES) // 2 - 1:
        PASSOS += [("parcial", 0, 12)]
PASSOS += [("conta", 0, 90), ("raiox", 0, 25), ("podio", 0, None)]


class Reporter(Pessoa):
    def zerar(self):
        super().zerar()
        self.tempos = {}  # número do desafio -> segundos até a resposta, só para desempate

    @property
    def certos(self):
        return [n for n, l in enumerate(LUGARES) if self.respostas.get(("desafio", n)) == l["certa"]]

    @property
    def chave(self):
        return -len(self.certos), round(sum(self.tempos[n] for n in self.certos), 1)

    def raiox(self):
        """Quanto a pessoa conhece dos próprios números. Só ela vê."""
        dadas = {n: v for n in range(len(LUGARES)) if (v := self.respostas.get(("espelho", n))) is not None}
        if len(dadas) * 2 < len(LUGARES):
            return None
        sabe = [n for n, v in dadas.items() if v in LUGARES[n]["sabe"]]
        falta = [n for n in dadas if n not in sabe]
        parte = len(sabe) / len(dadas)
        nome = "Olho aberto" if parte >= .8 else "Olho atento" if parte >= .4 else "Olho abrindo"
        # A reserva e os gastos do mês vêm primeiro: são a base do resto.
        proximo = next((n for n in (0, len(LUGARES) - 1) if n in falta), falta[0] if falta else None)
        return {"nome": nome, "sabe": len(sabe), "de": len(dadas),
                "passo": "Marque um dia do mês para conferir tudo de novo." if proximo is None else LUGARES[proximo]["passo"]}


class DeOlho(Programa):
    jogador = Reporter
    passos = PASSOS
    perguntas = ("abertura", "espelho", "desafio")

    def _limpar(self):
        self.passo = -1
        self.inicio = 0
        self.resultado = self.retrato = None

    def quantas_opcoes(self):
        if self.fase == "abertura":
            return 2
        return len(LUGARES[self.numero]["opcoes" if self.fase == "espelho" else "respostas"])

    def avancar(self):
        super().avancar()
        self.inicio = time.monotonic()

    def responder(self, j, passo, valor, confirmar=False):
        antes = self.resposta(j) if self.fase in self.perguntas else None
        if not super().responder(j, passo, valor, confirmar):
            return False
        if self.fase == "desafio" and valor != antes:
            j.tempos[self.numero] = time.monotonic() - self.inicio
        return True

    def meses(self, j):
        """Com a pergunta no ar, o ponto dela fica de fora: senão o placar do celular entregaria a resposta."""
        return len([n for n in j.certos if self.fase != "desafio" or n != self.numero])

    def classificacao(self):
        """Só quem já somou fôlego: ninguém é exposto por ter zero. Empate total divide a posição."""
        lista, pos, anterior = [], 0, None
        for i, j in enumerate(sorted((j for j in self.jogadores.values() if j.certos), key=lambda j: j.chave), 1):
            if j.chave != anterior:
                pos, anterior = i, j.chave
            lista.append((pos, j))
        return lista

    def _pouca_gente(self, total):
        if not total:
            return NENHUMA_RESPOSTA
        return POUCAS_RESPOSTAS[self.passo % len(POUCAS_RESPOSTAS)] if total < MINIMO else None

    def _preparar_espelho_r(self):
        c, l = self._contar("espelho"), LUGARES[self.numero]
        total = sum(c.values())
        discreto = self._pouca_gente(total)
        if discreto:
            self.resultado = {"manchete": discreto, "fatias": None}
            return
        (lider, n1), *resto = c.most_common()
        n2 = resto[0][1] if resto else 0
        rachado = (n1 - n2) * 100 / total <= 5
        self.resultado = {"manchete": "Opinião dividida: a turma não fala a mesma língua" if rachado else l["manchetes"][lider],
                          "fatias": fatias(c, len(l["opcoes"]))}

    def _preparar_desafio_r(self):
        c, l = self._contar("desafio"), LUGARES[self.numero]
        total = sum(c.values())
        discreto = self._pouca_gente(total)
        if discreto:
            self.resultado = {"manchete": discreto, "fatias": None}
            return
        a = c[l["certa"]] * 100 / total
        self.resultado = {"fatias": fatias(c, len(l["respostas"])), "manchete":
                          next(m for corte, m in MANCHETES_DESAFIO if a > corte)[self.numero % 3]}

    def _preparar_raiox(self):
        self.retrato = []
        for n, l in enumerate(LUGARES):
            c = Counter(int(v not in l["sabe"]) for j in self.jogadores.values()
                        if (v := j.respostas.get(("espelho", n))) is not None)
            if not self._pouca_gente(sum(c.values())):
                self.retrato.append({**fatias(c, 2)[0], "frase": l["retrato"], "local": l["assunto"]})
