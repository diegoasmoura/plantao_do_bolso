"""Entrada na sala e envio de mensagens, comuns aos dois programas."""
import asyncio
import os
import secrets

from jogo import ErroJogo, SenhaErrada

SENHA = os.environ.get("SENHA_SALA") or str(1000 + secrets.randbelow(9000))


programa = {"pagina": "/d"}  # página do celular que combina com o último telão aberto


async def enviar(ws, dados):
    try:
        await asyncio.wait_for(ws.send_json(dados), 3)
    except Exception:
        pass  # quem caiu recebe o estado completo ao reconectar


async def receber(ws, jogo, token, codigo):
    """Devolve o jogador, ou None se a pessoa não puder entrar."""
    await ws.accept()
    try:
        j = jogo.admitir(token, codigo, SENHA)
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
    novo = j.token != token and codigo == SENHA
    j.conexoes.add(ws)
    await enviar(ws, {"tipo": "token", "token": j.token, "codigo": j.codigo, "novo": novo})
    await enviar(ws, {"tipo": "ir", "para": programa["pagina"]})
    return j
