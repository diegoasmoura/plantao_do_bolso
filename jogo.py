"""Regras do jogo, sem nada de rede."""
import random
import secrets

from conteudo import ATIVOS, HEROIS, RODADAS

MAX_JOGADORES = 60
SALDO_INICIAL = 10_000.0
PISO = 100.0  # ninguém é eliminado: a vaquinha garante R$ 100
MULTA = 0.20  # custo extra de vender investimento às pressas
IDS = [a["id"] for a in ATIVOS]
RISCO = [a["id"] for a in ATIVOS if a["risco"]]


def codigo_em_uso(codigo):
    """Com várias salas abertas, salas.py troca por uma busca em todas."""
    return False


class ErroJogo(Exception):
    pass


class SenhaErrada(ErroJogo):
    pass


class Jogador:
    def __init__(self, heroi=None):  # None: ainda está escolhendo
        self.token = secrets.token_urlsafe(16)
        self.codigo = None  # código de volta, para continuar em outro aparelho
        self.heroi = heroi
        self.conexoes = set()
        self.zerar()

    def zerar(self):
        self.patrimonio = SALDO_INICIAL
        self.carteira = {i: 0 for i in IDS}  # em %, o que faltar fica parado na conta
        self.confirmou = False
        self.resultado = None
        self.historico = []
        self.posicao = self.posicao_anterior = None

    @property
    def nome(self):
        return None if self.heroi is None else HEROIS[self.heroi][0]

    @property
    def recente(self):
        """Ainda não jogou nada: pode ser descartado sem perda."""
        return not self.historico and not any(self.carteira.values())

    def publico(self):
        return {"heroi": self.heroi, "nome": self.nome, "online": bool(self.conexoes)}


class Jogo:
    jogador = Jogador

    def __init__(self):
        self.jogadores = {}
        self.fase = "lobby"  # lobby, decisao, turma, revelacao, ranking, final
        self.rodada = -1
        self.irmas = []  # as salas dos outros programas, de onde a pessoa pode estar vindo

    # ---------- jogadores ----------
    def _heroi_livre(self):
        usados = {j.heroi for j in self.jogadores.values()}
        return random.choice([i for i in range(len(HEROIS)) if i not in usados])

    def admitir(self, token, codigo, senha):
        """Entra quem já estava (pela chave guardada no aparelho ou pelo código de volta) ou quem sabe a senha."""
        j = next((j for j in self.jogadores.values() if codigo and j.codigo == codigo), None)
        if j:
            novo = self.jogadores.get(token)
            if novo and novo is not j and novo.recente and len(novo.conexoes) == 0:
                del self.jogadores[token]  # entrou como novo por engano e agora retomou o seu lugar
            return self.entrar(j.token)
        if token not in self.jogadores:
            la = next((j for irma in self.irmas for j in irma.jogadores.values() if j.token == token or (codigo and j.codigo == codigo)), None)
            if la:  # o telão trocou de programa: a pessoa vem junto, com o mesmo herói
                j = self.entrar()
                del self.jogadores[j.token]
                if la.heroi is not None and la.heroi not in self.ocupados():
                    j.heroi = la.heroi
                j.token, j.codigo = la.token, la.codigo
                self.jogadores[j.token] = j
                return j
        if codigo != senha and (codigo or token not in self.jogadores):
            raise SenhaErrada("Digite a senha da sala.")
        return self.entrar(token)

    def entrar(self, token=None):
        if token in self.jogadores:
            return self.jogadores[token]
        if len(self.jogadores) >= MAX_JOGADORES:
            ausente = next((j for j in self.jogadores.values() if not j.conexoes), None)
            if self.fase != "lobby" or not ausente:
                raise ErroJogo("A sala está cheia (60 heróis).")
            del self.jogadores[ausente.token]
        # Quem chega com o jogo andando recebe um herói sorteado.
        j = self.jogador(None if self.fase == "lobby" else self._heroi_livre())
        usados = {p.codigo for p in self.jogadores.values()}
        while j.codigo is None or j.codigo in usados or codigo_em_uso(j.codigo):
            j.codigo = str(10000 + secrets.randbelow(90000))
        self.jogadores[j.token] = j
        return j

    def ocupados(self):
        return [j.heroi for j in self.jogadores.values() if j.heroi is not None]

    def escolher_heroi(self, j, heroi):
        """Quem escolhe primeiro leva. heroi=None sorteia um livre."""
        if self.fase != "lobby":
            return False
        if heroi is None:
            heroi = self._heroi_livre()
        if type(heroi) is not int or not 0 <= heroi < len(HEROIS) or heroi in self.ocupados():
            return False
        j.heroi = heroi
        return True

    def remover(self, heroi):
        if heroi is None:
            return None
        j = next((j for j in self.jogadores.values() if j.heroi == heroi), None)
        if j:
            del self.jogadores[j.token]
        return j

    # ---------- decisão ----------
    def investir(self, j, carteira, confirmar=False):
        if self.fase != "decisao" or j.confirmou:
            return False
        if not isinstance(carteira, dict):
            return False
        nova = {i: carteira.get(i, 0) for i in IDS}
        if any(type(v) is not int or v < 0 or v % 10 for v in nova.values()) or sum(nova.values()) > 100:
            return False
        j.carteira = nova
        j.confirmou = bool(confirmar)
        return True

    def todos_confirmaram(self):
        online = [j for j in self.jogadores.values() if j.conexoes]
        return bool(online) and all(j.confirmou for j in online)

    # ---------- fluxo ----------
    def avancar(self):
        if self.fase == "lobby":
            if not self.jogadores:
                raise ErroJogo("Ninguém entrou ainda.")
            for j in self.jogadores.values():
                if j.heroi is None:
                    j.heroi = self._heroi_livre()
            self._nova_rodada()
        elif self.fase == "decisao":
            self.fase = "turma"
        elif self.fase == "turma":
            self._apurar()
            self.fase = "revelacao"
        elif self.fase == "revelacao":
            self.fase = "ranking"
        elif self.fase == "ranking":
            if self.rodada + 1 < len(RODADAS):
                self._nova_rodada()
            else:
                self.fase = "final"

    def _nova_rodada(self):
        self.rodada += 1
        self.fase = "decisao"
        for j in self.jogadores.values():
            j.confirmou = False

    def reiniciar(self):
        self.fase, self.rodada = "lobby", -1
        self.jogadores = {t: j for t, j in self.jogadores.items() if j.conexoes}
        for j in self.jogadores.values():
            j.zerar()

    def _apurar(self):
        r = RODADAS[self.rodada]
        imprevisto = r.get("imprevisto")
        for j in self.jogadores.values():
            antes = j.patrimonio
            valores = {i: antes * j.carteira[i] / 100 * (1 + r["retornos"][i] / 100) for i in IDS}
            caixa = antes * (100 - sum(j.carteira.values())) / 100
            total = caixa + sum(valores.values())
            rendimento = total - antes
            conta = multa = 0.0
            if imprevisto:
                conta = imprevisto["valor"]
                # A reserva (conta + renda fixa) paga sem multa; o resto é vendido às pressas.
                multa = max(0.0, conta - caixa - valores["rf"]) * MULTA
            j.patrimonio = max(PISO, total - conta - multa)
            j.resultado = {"antes": antes, "rendimento": rendimento, "conta": conta,
                           "multa": multa, "depois": j.patrimonio}
            j.historico.append({"rodada": self.rodada, "carteira": dict(j.carteira)})
        pos, valor = 0, None
        for lugar, j in enumerate(self.ranking(), 1):
            if round(j.patrimonio, 2) != valor:  # empate divide a mesma posição
                pos, valor = lugar, round(j.patrimonio, 2)
            j.posicao_anterior, j.posicao = j.posicao, pos

    def ranking(self):
        return sorted(self.jogadores.values(), key=lambda j: -j.patrimonio)

    # ---------- telão ----------
    def divisao_turma(self):
        n = len(self.jogadores) or 1
        media = {i: sum(j.carteira[i] for j in self.jogadores.values()) / n for i in IDS}
        media["parado"] = 100 - sum(media.values())
        return media

    def premios(self):
        rank = self.ranking()
        if not rank:
            return []
        premios = [("🏆", "Maior patrimônio", rank[0], "Terminou com mais dinheiro")]

        def concentracao(j):
            # Dinheiro parado conta como uma fatia, e não como diversificação.
            return sum((sum((v / 100) ** 2 for v in h["carteira"].values())
                        + ((100 - sum(h["carteira"].values())) / 100) ** 2)
                       for h in j.historico) / len(j.historico)

        def arriscado(j):
            return sum(max(h["carteira"][i] for i in RISCO) for h in j.historico) / len(j.historico)

        def alface(j):
            """Quanto vendeu de um ativo de risco logo depois de ele cair."""
            pior = 0
            for a, b in zip(j.historico, j.historico[1:]):
                for i in RISCO:
                    if RODADAS[a["rodada"]]["retornos"][i] < 0:
                        pior = max(pior, a["carteira"][i] - b["carteira"][i])
            return pior

        ativos = [j for j in rank if any(sum(h["carteira"].values()) for h in j.historico)]
        if ativos:
            d = min(ativos, key=concentracao)
            if concentracao(d) < 0.6:
                premios.append(("🧺", "Ovos em várias cestas", d, "A carteira mais diversificada"))
            m = max(ativos, key=alface)
            if alface(m) >= 20:
                premios.append(("🥬", "Mão de alface", m, f"Vendeu {alface(m)}% da carteira logo após a queda"))
            t = max(ativos, key=arriscado)
            if arriscado(t) >= 50:
                premios.append(("🎲", "All-in do ano", t, f"Em média, {arriscado(t):.0f}% num só ativo de risco"))
        return [{"icone": i, "titulo": t, "jogador": j.publico(), "motivo": m} for i, t, j, m in premios]
