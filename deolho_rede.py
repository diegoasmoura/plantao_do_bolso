"""O que o telão e os celulares recebem no De Olho no Bolso."""
from deolho import DeOlho
from estudio_rede import Estudio
from programa import MINIMO
from reportagem import ABERTURA, LUGARES


class Reportagem(Estudio):
    caminho = "/ws/deolho"
    regras = DeOlho
    com_tempo = {"abertura", "espelho", "desafio"}

    def base(self):
        p, f = self.p, self.p.fase
        e = {"tipo": "estado", "fase": f, "rodada": p.passo, "numero": p.numero + 1, "minimo": MINIMO,
             "lugares": len(LUGARES), "restante": self.restante()}
        if f == "abertura":
            e.update(ABERTURA)
        elif f.split("_")[0] in p.perguntas:
            l = LUGARES[p.numero]
            e.update(cena=l["cenas"][f.startswith("desafio")], local=l["local"], assunto=l["assunto"])
            if f.startswith("espelho"):
                e.update(texto=l["pergunta"], opcoes=l["opcoes"], entrada=l["entrada"])
            else:
                e.update(texto=l["desafio"], opcoes=l["respostas"])
            if f == "desafio_r":  # a resposta só sai daqui depois que o tempo acaba
                e.update(certa=l["certa"], explicacao=l["explicacao"], plantao=l["plantao"])
        return e

    def telao(self):
        p, e = self.p, super().telao()
        if p.fase in ("espelho_r", "desafio_r"):
            e["resultado"] = p.resultado
        if p.fase == "raiox":
            e["retrato"] = p.retrato
        if p.fase in ("parcial", "podio"):
            e["ranking"] = [{**j.publico(), "posicao": pos, "meses": len(j.certos)} for pos, j in p.classificacao()[:8]]
        return e

    def celular(self, j, base):
        p = self.p
        eu = {**j.publico(), "confirmou": p.confirmou(j), "meses": p.meses(j), "resposta": p.resposta(j, p.fase.removesuffix("_r"))}
        e = {**base, "eu": eu}
        if p.fase == "lobby":
            e["ocupados"] = p.ocupados()
        if p.fase in ("parcial", "podio"):
            eu["posicao"] = next((pos for pos, x in p.classificacao() if x is j), None)
        if p.fase in ("conta", "podio"):
            palpite = j.respostas.get(("espelho", len(LUGARES) - 1))
            eu["palpite"] = None if palpite is None else LUGARES[-1]["opcoes"][palpite]
        if p.fase in ("raiox", "podio"):
            eu["raiox"] = j.raiox()
        return e
