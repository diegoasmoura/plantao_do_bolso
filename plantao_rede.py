"""O que o telão e os celulares recebem no Plantão do Bolso. Pergunta, opções e respostas vão só para o telão."""
from estudio_rede import Estudio
from perguntas import DURACOES, MISSAO, RODADAS
from plantao import BANCO, Plantao, ficha


class Redacao(Estudio):
    caminho = "/ws/plantao"
    regras = Plantao
    com_tempo = Plantao.perguntas

    def base(self):
        p = self.p
        return {"tipo": "estado", "fase": p.fase, "rodada": p.passo, "numero": p.numero + 1, "restante": self.restante()}

    def telao(self):
        p, f, e = self.p, self.p.fase, super().telao()
        e["soma"] = p.soma
        if f == "lobby":
            e["duracoes"] = [ficha(d) for d in DURACOES]
        if f in (*p.perguntas, "resultado"):
            q = p.atual
            e.update(texto=q["texto"], opcoes=q["opcoes"], tipoPergunta=q.get("tipo", f), cena=q["cena"])
            if f in ("pergunta", "resultado"):
                desta = [n for g, n, _ in p.passos if g == "pergunta" and BANCO[n]["rodada"] == q["rodada"]]
                e.update(tema=RODADAS[q["rodada"]]["nome"], indice=desta.index(p.numero) + 1, de=len(desta))
        if f == "resultado":  # a resposta só sai daqui depois que o tempo acaba
            e.update(licao=q["licao"], certa=q.get("certa"), resultado=p.resultado,
                     turma=[{**j.publico(), "lado": p.lado(j)} for j in p.jogadores.values() if j.conexoes])
        if f in ("noticia", "conversa"):
            r = RODADAS[p.numero]
            e.update(tema=r["nome"], indice=p.numero + 1, de=len(RODADAS))
            if f == "noticia":
                e.update(destaque=r["numero"], noticia=r["noticia"], gancho=r["gancho"], fonte=r["fonte"])
            else:
                e["conversa"] = r["conversa"]
        if f == "mesas":
            e["mesas"] = p.mesas()
        if f == "missao":
            e["missao"] = MISSAO
        if f == "fim":
            e["final"] = p.final
        return e

    def celular(self, j, base):
        p = self.p
        eu = {**j.publico(), "confirmou": p.confirmou(j), "resposta": p.resposta(j)}
        e = {**base, "eu": eu}
        if p.fase == "lobby":
            e["ocupados"] = p.ocupados()
        if p.fase in ("mesas", "missao"):
            eu["mesa"] = j.mesa
        return e
