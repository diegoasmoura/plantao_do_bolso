# Plantão do Bolso, De Olho no Bolso e Sobreviva ao Mercado

Três programas para até 60 pessoas, com telão e celulares, sem cadastro e sem digitar nome:

- **Plantão do Bolso** (`/plantao`): programa ao vivo sobre o que a turma sabe e faz com o próprio dinheiro.
  A duração (11, 21 ou 37 min) se marca no rodapé do telão, antes de clicar em Começar. O celular é só o controle (A ou B). Termina com a estimativa final da turma. Roteiro em `ROTEIRO.md`.
- **De Olho no Bolso** (`/deolho`): reportagem ao vivo sobre conhecimentos básicos do próprio dinheiro. O repórter Nestor
  Trocado perdeu R$ 50 e procura em seis lugares. Termina com a conta de quantos meses a reserva de cada um duraria, feita só no celular.
- **Sobreviva ao Mercado** (`/telao`): jogo de investimentos em 6 rodadas.

A tela principal (`/`) abre o telão do Plantão do Bolso já com uma sala; **Nova sala**, no rodapé, abre outra em nova aba. No celular, ela pede a senha. Cada sala tem o seu telão, a sua senha, o seu QR code e a sua turma, e várias podem correr ao mesmo tempo.

## Rodar

    python3 -m venv .venv                          # só na primeira vez
    .venv/bin/pip install -r requirements.txt      # só na primeira vez
    .venv/bin/python servidor.py

O terminal mostra o endereço da tela principal. Os celulares entram pelo QR code, no mesmo Wi-Fi.

### No NAS (Docker)

Precisa de um NAS com Docker Compose. Por SSH:

    git clone https://github.com/diegoasmoura/plantao_do_bolso.git
    cd plantao_do_bolso
    cp .env.example .env
    docker compose up -d --build

Pela tela do NAS (Container Manager, Container Station, Portainer): crie um projeto com esta pasta, que já tem o `docker-compose.yml`.

- Tela principal: `http://IP-DO-NAS:8090`. Sem `URL_PUBLICA`, abra sempre pelo IP do NAS: o QR usa esse endereço.
- Celulares: pelo QR, no mesmo Wi-Fi do NAS.
- Atualizar: `git pull && docker compose up -d --build`. Reiniciar apaga todas as salas.
- Ver o que houve: `docker compose logs`.

### Senha e retorno

- A **senha da sala** (4 números) aparece no telão. O QR do telão já leva a senha e a pessoa entra direto; quem digita o endereço precisa dela.
- Fechou a página? Abrir de novo no mesmo navegador volta ao mesmo ponto.
- Trocou de celular? O **código de volta** (5 números, no celular de cada um) devolve o lugar.
- Qualquer pessoa com o endereço pode criar salas, até 30 ao mesmo tempo (`MAX_SALAS`, em `salas.py`). Uma sala sai sozinha depois de 6 horas sem ninguém.
- O link do telão leva a chave da sala: quem o tem controla o programa. Para a turma, só o QR ou a senha.
- Sala fixa, opcional: com `CHAVE_TELAO` e `SENHA_SALA` preenchidas, existe sempre uma sala com essa chave e essa senha.

### Visuais do jogo de investimentos

Acrescente ao link do telão: `&versao=a` (Plantão do Mercado), `&versao=b` (Torneio de luta) ou
`&versao=c` (Caderno de rabiscos). Sem isso, abre o original. Arquivos: `static/telao-<letra>.html` e `.css`.
O QR de cada telão abre o celular no mesmo visual (`/a`, `/b`, `/c`, ou `/o` para o original): `static/celular-<letra>.css`.

### Abertura

O Plantão e o De Olho abrem com um desenho animado colorido de uns 13 segundos, uma vez por aba. Clique ou Esc pula; o botão
**Abertura**, na tela do QR, toca de novo. Os textos e as tomadas ficam em `programa.vinheta`, em `static/plantao-telao.html` e
`static/deolho-telao.html`; a animação, em `static/abertura.js` e `static/abertura.css`.

### Cenários

Cada pergunta tem o seu: no Plantão, pelo campo `cena` em `perguntas.py`; no De Olho, pelo campo `cenas` em `reportagem.py`. Tudo é desenho vetorial, sem fotos:

- `static/pecas.js`: peças (`PECAS`), cenas (`CENAS`) e disposição (`PLANTA`).
- `static/cenarios.js`: troca de cena e equipe de filmagem, que acompanha o lado mais cheio.
- `static/cenario.css`: movimento. Com "reduzir movimento" ligado no sistema, fica tudo parado.

A turma senta em poltronas de auditório (`grade`, `vagas` e `sentarSetores`, em `static/estudio.js`): a de espera é fixa e, ao responder, cada um vai
para uma livre do setor que escolheu.

`previas/plateia-10-a-60.png` mostra a plateia com 10, 20, 30, 40, 50 e 60 participantes simulados.

## Ajustar

- `reportagem.py`: perguntas, lugares, falas e tempos do De Olho no Bolso.
- `"cenas"` em `reportagem.py`: cenário da pergunta e do desafio de cada lugar (nomes de `CENAS`, em `static/pecas.js`).

- `perguntas.py`: durações, rodadas, perguntas, explicações e compromissos do Plantão do Bolso. `entra` diz a partir de qual duração a pergunta aparece (1 rápida, 2 média, 3 completa).
- `montar_passos` em `plantao.py`: ordem e segundos de cada tela do Plantão. `MINIMO` em `programa.py`: respostas necessárias para o De Olho mostrar números.
- `GIRO` em `static/baloes.js`: manchetes do Giro do elenco.
- `conteudo.py`: manchetes, retornos, lições, imprevistos, nomes e emblemas dos heróis.
- `TEMPOS` em `mercado_rede.py`: segundos de cada tela do jogo de investimentos.
- Retornos são anuais, nominais e aproximados, em reais, sem impostos ou taxas.

## Testar

- Vários jogadores no mesmo navegador: abra `/SENHA?teste=1` em abas diferentes.
- **Ensaiar sozinho**, com 30 heróis simulados respondendo: `.venv/bin/python teste_plantao.py CHAVE 8000 ensaio 30`
- As três durações do Plantão, com 60 heróis: `.venv/bin/python teste_plantao.py CHAVE`
- Jogo de investimentos com 60 heróis: `.venv/bin/python teste_60.py CHAVE`

- Salas separadas: `.venv/bin/python teste_salas.py 8000`

Os três primeiros pedem a senha da sala. `CHAVE` é a da sala fixa ou a que aparece no link do telão.

## Hospedar

Use **um único processo** (a partida fica na memória). Variáveis: `PORT`, `URL_PUBLICA` e, para a sala fixa, `CHAVE_TELAO` e `SENHA_SALA`
(ex.: `https://meujogo.exemplo.com`). Reiniciar o servidor apaga as salas.

## Heróis

Cada herói é uma frase em inglês em `conteudo.py`. Mudou a frase? Redesenhe só ele (precisa do Google Chrome):

    .venv/bin/python gerar_herois.py 3     # a primeira posição é 0; sem número, refaz todos

## Créditos

Desenhos feitos com o motor do [Describble](https://github.com/gasparegas/describble), com capa e máscara próprias.
Código MIT e desenhos CC0: licenças em `avatares/describble/`.

Cenários e abertura desenhados em SVG para este projeto.

## Cenas

O estúdio do Plantão (palco e plataformas) fica em `static/palco.js` e `static/palco.css`.
Cor, estampa e transição de cada tela do De Olho e da versão A ficam em `static/cena.css`.
Os celulares acompanham sempre o último telão aberto.
