"""O que os programas ao vivo têm em comum: passos, respostas com confirmação e privacidade. Sem nada de rede."""
from collections import Counter

from jogo import ErroJogo, Jogador, Jogo

MINIMO = 5  # com menos respostas que isso, o telão não mostra números (privacidade)


class Pessoa(Jogador):
    def zerar(self):
        self.respostas = {}  # (fase, número) -> opção
        self.confirmado = None  # passo em que tocou em "Confirmar"
        self.mesa = None

    @property
    def recente(self):
        return not self.respostas


def fatias(contagem, opcoes):
    """Percentuais para o telão. Perto da unanimidade não mostra o número exato."""
    total = sum(contagem.values())
    p = [contagem[i] * 100 / total for i in range(opcoes)]
    quase = max(p) > 90
    return [{"pct": (95 if v > 90 else 0) if quase else round(v),
             "texto": ("mais de 90%" if v > 90 else "menos de 10%") if quase else f"{round(v)}%"} for v in p]


class Programa(Jogo):
    jogador = Pessoa
    passos = []  # cada passo: (fase, número da pergunta, segundos)
    perguntas = ()  # fases em que se responde

    def __init__(self):
        super().__init__()
        self._limpar()

    def _limpar(self):
        self.passo = -1

    @property
    def numero(self):
        return self.passos[self.passo][1] if self.passo >= 0 else 0

    @property
    def segundos(self):
        return self.passos[self.passo][2] if self.passo >= 0 else None

    def avancar(self):
        if self.fase != "lobby" and self.passo == len(self.passos) - 1:
            return
        if self.fase == "lobby":
            if not self.jogadores:
                raise ErroJogo("Ninguém entrou ainda.")
            for j in self.jogadores.values():
                if j.heroi is None:
                    j.heroi = self._heroi_livre()
        self.passo += 1
        self.fase = self.passos[self.passo][0]
        preparar = getattr(self, f"_preparar_{self.fase}", None)
        if preparar:
            preparar()

    def reiniciar(self):
        super().reiniciar()
        self._limpar()

    def escolher_duracao(self, duracao):
        """Só o Plantão tem mais de uma duração."""

    def quantas_opcoes(self):
        raise NotImplementedError

    def lado(self, j):
        """Para onde o herói anda no telão. Só em pergunta que pode ser vista por todos."""
        return self.resposta(j) if self.fase == "abertura" else None

    def responder(self, j, passo, valor, confirmar=False):
        """Dá para trocar até confirmar; se o tempo acabar antes, vale a opção marcada. O passo evita que um toque atrasado caia na pergunta seguinte."""
        if self.fase not in self.perguntas or passo != self.passo or self.confirmou(j):
            return False
        if type(valor) is not int or not 0 <= valor < self.quantas_opcoes():
            return False
        j.respostas[self.fase, self.numero] = valor
        if confirmar:
            j.confirmado = passo
        return True

    def confirmou(self, j):
        return j.confirmado == self.passo

    def resposta(self, j, fase=None):
        return j.respostas.get((fase or self.fase, self.numero))

    def todos_responderam(self):
        online = [j for j in self.jogadores.values() if j.conexoes]
        return bool(online) and all(self.confirmou(j) for j in online)

    def _contar(self, fase):
        return Counter(v for j in self.jogadores.values() if (v := self.resposta(j, fase)) is not None)
