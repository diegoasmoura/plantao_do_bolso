"""As salas abertas. Cada uma tem a sua chave (telão), a sua senha (celulares) e a sua turma. Tudo fica na memória."""
import asyncio
import secrets
import time

import jogo
from deolho_rede import Reportagem
from mercado_rede import Mercado
from plantao_rede import Redacao
from rede import enviar

MAX_SALAS = 30
VALIDADE = 6 * 3600  # segundos sem ninguém conectado até a sala sair sozinha
FOLGA_CHEIO = 30 * 60  # com tudo ocupado, uma sala vazia há este tempo cede o lugar
NOMES = {"p": "Plantão do Bolso", "d": "De Olho no Bolso"}  # o resto é o jogo de investimentos


class Sala:
    def __init__(self, chave, senha, versao="p", fixa=False):
        self.chave, self.senha, self.versao, self.fixa = chave, senha, versao, fixa
        self.plantao, self.deolho, self.mercado = Redacao(), Reportagem(), Mercado()
        self.estudios = (self.deolho, self.plantao, self.mercado)
        self.visto = time.monotonic()
        jogos = [e.p for e in self.estudios]
        for este in jogos:
            este.irmas = [outro for outro in jogos if outro is not este]

    @property
    def pagina(self):
        """Página do celular que combina com o último telão aberto nesta sala."""
        return f"/{self.versao}"

    def jogadores(self):
        return [j for e in self.estudios for j in e.p.jogadores.values()]

    def celulares(self):
        return [ws for j in self.jogadores() for ws in list(j.conexoes)]

    def teloes(self):
        return [ws for e in self.estudios for ws in list(e.teloes)]

    def vazia_ha(self):
        if self.celulares() or self.teloes():
            self.visto = time.monotonic()
        return time.monotonic() - self.visto

    def tocar(self):
        self.visto = time.monotonic()

    async def trocar_programa(self, versao):
        """Os celulares acompanham o último telão aberto."""
        self.versao = versao
        m = {"tipo": "ir", "para": self.pagina}
        await asyncio.gather(*(enviar(ws, m) for ws in self.celulares()))

    def resumo(self):
        return {"chave": self.chave, "senha": self.senha, "versao": self.versao,
                "programa": NOMES.get(self.versao, "Sobreviva ao Mercado"),
                "pessoas": sum(bool(j.conexoes) for j in self.jogadores())}


salas = {}  # chave -> Sala


def codigo_em_uso(codigo):
    return any(j.codigo == codigo for s in salas.values() for j in s.jogadores())


jogo.codigo_em_uso = codigo_em_uso  # o código de volta diz sozinho de que sala é


def _parar(sala):
    salas.pop(sala.chave, None)
    for e in sala.estudios:
        if e.relogio:
            e.relogio.cancel()


def criar(versao="p", chave=None, senha=None):
    """Abre uma sala, ou devolve None se não há lugar."""
    for s in [s for s in salas.values() if not s.fixa and s.vazia_ha() > VALIDADE]:
        _parar(s)
    if len(salas) >= MAX_SALAS:
        velha = max((s for s in salas.values() if not s.fixa), key=Sala.vazia_ha, default=None)
        if not velha or velha.vazia_ha() < FOLGA_CHEIO:
            return None
        _parar(velha)
    usadas = {s.senha for s in salas.values()}
    fixa = chave is not None
    while not senha or senha in usadas:
        senha = str(1000 + secrets.randbelow(9000))
    sala = Sala(chave or secrets.token_urlsafe(12), senha, versao, fixa)
    salas[sala.chave] = sala
    return sala


async def encerrar(sala):
    _parar(sala)
    celulares, teloes = sala.celulares(), sala.teloes()
    await asyncio.gather(*(enviar(ws, {"tipo": "removido", "texto": "A sala foi encerrada."}) for ws in celulares))
    await asyncio.gather(*(ws.close(4404) for ws in celulares), *(ws.close(4403) for ws in teloes), return_exceptions=True)


def da_senha(senha):
    return next((s for s in salas.values() if s.senha == senha), None)


def do_participante(token, codigo):
    """A senha manda: quem lê o QR de outra sala troca de sala. Depois valem o código de volta e o lugar guardado no aparelho."""
    if codigo:
        return da_senha(codigo) or next((s for s in salas.values() if any(j.codigo == codigo for j in s.jogadores())), None)
    return next((s for s in salas.values() if token and any(j.token == token for j in s.jogadores())), None)
