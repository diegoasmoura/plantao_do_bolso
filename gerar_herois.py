"""Redesenha os heróis a partir das frases de conteudo.py (precisa do Google Chrome).
Uso: python gerar_herois.py [posição ...]   sem posição, refaz todos."""
import asyncio
import base64
import functools
import json
import os
import subprocess
import sys
import tempfile
import threading
import urllib.request
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

from websockets.asyncio.client import connect

from conteudo import HEROIS

RAIZ = Path(__file__).parent
DESTINO = RAIZ / "static" / "herois"
CHROME = os.environ.get("CHROME", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome")


class Silencioso(SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


async def desenhar(porta_chrome, url, quais):
    for _ in range(50):
        try:
            req = urllib.request.Request(f"http://127.0.0.1:{porta_chrome}/json/new?{url}", method="PUT")
            alvo = json.load(urllib.request.urlopen(req))
            break
        except OSError:
            await asyncio.sleep(0.2)
    async with connect(alvo["webSocketDebuggerUrl"], max_size=None) as ws:
        n = 0

        async def js(codigo):
            nonlocal n
            n += 1
            await ws.send(json.dumps({"id": n, "method": "Runtime.evaluate",
                                      "params": {"expression": codigo, "awaitPromise": True}}))
            while (r := json.loads(await ws.recv())).get("id") != n:
                pass
            if "exceptionDetails" in r["result"]:
                raise RuntimeError(r["result"]["exceptionDetails"])
            return r["result"]["result"].get("value")

        for _ in range(50):
            if await js("document.title") == "pronto":
                break
            await asyncio.sleep(0.2)
        for i in quais:
            nome, _, frase = HEROIS[i]
            r = json.loads(await js(f"gerar({i}, {json.dumps(frase)})"))
            if r["naoEntendi"]:
                print(f"{i} {nome}: não entendi {r['naoEntendi']}")
            for tipo in ("foto", "base", "vitoria", "derrota"):
                (DESTINO / f"{i}-{tipo}.webp").write_bytes(base64.b64decode(r[tipo].split(",")[1]))


def main():
    quais = [int(a) for a in sys.argv[1:]] or range(len(HEROIS))
    DESTINO.mkdir(exist_ok=True)
    web = ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Silencioso, directory=RAIZ / "avatares"))
    threading.Thread(target=web.serve_forever, daemon=True).start()
    with tempfile.TemporaryDirectory(ignore_cleanup_errors=True) as perfil:
        chrome = subprocess.Popen([CHROME, "--headless=new", "--remote-debugging-port=9377",
                                   f"--user-data-dir={perfil}", "about:blank"], stderr=subprocess.DEVNULL)
        try:
            asyncio.run(desenhar(9377, f"http://127.0.0.1:{web.server_port}/gerar.html", quais))
        finally:
            chrome.terminate()
            chrome.wait()
    print(f"{len(quais)} heróis desenhados em {DESTINO}")


if __name__ == "__main__":
    main()
