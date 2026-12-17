"""Entrada na sala e envio de mensagens, comuns aos programas."""
import asyncio

from jogo import ErroJogo, SenhaErrada


async def enviar(ws, dados):
    try:
        await asyncio.wait_for(ws.send_json(dados), 3)
    except Exception:
        pass  # quem caiu recebe o estado completo ao reconectar


async def receber(ws, sala, jogo, token, codigo):
    """Devolve o jogador, ou None se a pessoa não puder entrar. sala=None: ninguém conhece esse número."""
    await ws.accept()
    try:
        if not sala:
            raise SenhaErrada("Digite a senha da sala.")
        j = jogo.admitir(token, codigo, sala.senha)
    except SenhaErrada:
        if codigo:
            await asyncio.sleep(1)  # torna inútil sair testando códigos
        await enviar(ws, {"tipo": "senha", "errada": bool(codigo)})
        await ws.close(4401)
        return None
    except ErroJogo as erro:
        await enviar(ws, {"tipo": "erro", "texto": str(erro)})
        await ws.close(4409)
        return None
    novo = j.token != token and codigo == sala.senha
    j.conexoes.add(ws)
    sala.tocar()
    await enviar(ws, {"tipo": "token", "token": j.token, "codigo": j.codigo, "novo": novo})
    await enviar(ws, {"tipo": "ir", "para": sala.pagina})
    return j
