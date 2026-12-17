"""Conteúdo do jogo: edite aqui manchetes, retornos, imprevistos e nomes."""

ATIVOS = [
    {"id": "rf", "nome": "Renda fixa", "icone": "🛡️", "cor": "#2f9e62", "risco": False},
    {"id": "acoes", "nome": "Ações", "icone": "🚀", "cor": "#e23d3d", "risco": True},
    {"id": "fiis", "nome": "FIIs", "icone": "🏢", "cor": "#8a4fd0", "risco": True},
    {"id": "dolar", "nome": "Dólar", "icone": "💵", "cor": "#1f7ad1", "risco": True},
    {"id": "cripto", "nome": "Bitcoin", "icone": "🪙", "cor": "#f08c00", "risco": True},
]

# Retornos anuais nominais aproximados, em % e em reais:
# CDI, Ibovespa, IFIX, dólar e bitcoin. Sem impostos nem taxas.
RODADAS = [
    {"ano": 2016, "manchete": "Presidente pode cair e o país está em recessão",
     "pista": "Os juros estão altíssimos. Todo mundo está pessimista.",
     "retornos": {"rf": 14.0, "acoes": 38.9, "fiis": 32.3, "dolar": -16.5, "cripto": 87},
     "licao": "A bolsa costuma subir antes de a economia melhorar. Quando a notícia boa chega, o preço já andou."},
    {"ano": 2021, "manchete": "Vacina chegou! Bolsa perto do recorde e juro no chão",
     "pista": "A renda fixa rende quase nada. A inflação começa a incomodar.",
     "retornos": {"rf": 4.4, "acoes": -11.9, "fiis": -2.3, "dolar": 7.4, "cripto": 76},
     "licao": "Otimismo geral não garante lucro. Quando o juro sobe, ações e FIIs costumam sofrer.",
     "imprevisto": {"icone": "🚗", "titulo": "Seu carro quebrou!", "valor": 1500}},
    {"ano": 2015, "manchete": "Governo promete arrumar as contas públicas",
     "pista": "A nota de crédito do país está em risco e a inflação acelera.",
     "retornos": {"rf": 13.2, "acoes": -13.3, "fiis": 5.4, "dolar": 47.0, "cripto": 98},
     "licao": "O dólar costuma subir quando o Brasil vai mal. Um pouco dele funciona como seguro da carteira."},
    {"ano": 2018, "manchete": "Bitcoin vira assunto até no churrasco da família",
     "pista": "Ele multiplicou de preço no ano passado. Seu cunhado já comprou.",
     "retornos": {"rf": 6.4, "acoes": 15.0, "fiis": 5.6, "dolar": 17.1, "cripto": -69},
     "licao": "Quando todo mundo já comprou, pode faltar quem compre de você. Rentabilidade passada não garante a futura.",
     "imprevisto": {"icone": "🦷", "titulo": "Canal no dente!", "valor": 2000}},
    {"ano": 2024, "manchete": "Juros em queda: analistas apostam em ano forte na bolsa",
     "pista": "As contas do governo preocupam. Lá fora, o apetite por risco é grande.",
     "retornos": {"rf": 10.9, "acoes": -10.4, "fiis": -5.9, "dolar": 27.3, "cripto": 182},
     "licao": "Especialista também erra. Diversificar é admitir que ninguém sabe o futuro."},
    {"ano": 2022, "manchete": "Guerra na Europa e inflação no mundo todo",
     "pista": "Os juros sobem rápido em vários países. O dinheiro fácil acabou.",
     "retornos": {"rf": 12.4, "acoes": 4.7, "fiis": 2.2, "dolar": -5.3, "cripto": -67},
     "licao": "Depois de perder 67%, é preciso ganhar 203% só para empatar. Evitar o tombo grande vale muito."},
]

# Nome, frase da tela de seleção e descrição do desenho (em inglês, o vocabulário
# mais completo do desenhista). Mudou a descrição? Rode: python gerar_herois.py <posição>
HEROIS = [
    # 0
    ("Nazaré Confusa", "Fiz as contas. Não entendi nada.",
     "blonde woman, long wavy hair, surprised, raised eyebrow, hoop earrings"),
    # 1
    ("Caramelo Supremo", "Adotado por todos, dono de ninguém.",
     "tan skin, fox ears, messy brown hair, happy"),
    # 2
    ("Capitão Stonks", "Só sobe! Até a hora que desce.",
     "bald, blue suit, smug, square jaw"),
    # 3
    ("Calma Calabreso", "Respira. É só volatilidade.",
     "chef hat, black mustache, smile, round face"),
    # 4
    ("Receba!", "Dividendo na conta? Receba!",
     "black curly hair, headband, happy, open mouth, yellow tracksuit"),
    # 5
    ("É Verdade Esse Bilete", "Não vai ter prejuízo. Ass: o banco.",
     "kid, freckles, smirk, pencil behind ear, messy red hair"),
    # 6
    ("Investidor de Grupo", "Vi no grupo, já comprei.",
     "backwards cap, sunglasses, smug, necklace, stubble"),
    # 7
    ("Gata Rabugenta", "Caiu 2%? Nem olha pra mim.",
     "woman, grey cat ears, long grey hair, angry, choker"),
    # 8
    ("Sextou Man", "Meu fundo de emergência é pro happy hour.",
     "party hat, happy, open shirt, floral, mustache"),
    # 9
    ("Tá Pago", "Treino e boleto: os dois tão pagos.",
     "tank top, red bandana, sweating, stubble, smirk"),
    # 10
    ("Senhora do Pix", "Manda a chave que eu mando o áudio.",
     "old woman, curlers, reading glasses, happy"),
    # 11
    ("Rainha do Meme", "Meu reinado rende mais que o CDI.",
     "woman, crown, pink hair, long hair, smug"),
    # 12
    ("Tá Tranquilo, Tá Favorável", "A carteira caiu, mas a pose ficou.",
     "backwards cap, sunglasses, smile, gold necklace, tan skin"),
    # 13
    ("Zen Até Cair", "Saldo zero, mente vazia.",
     "bald, asleep, smile, round face, big ears"),
    # 14
    ("Eu Sou Rica!", "Rica em dívidas, mas rica!",
     "woman, long wavy brown hair, smug, necklace, earring, purple dress"),
    # 15
    ("Não Sou Capaz de Opinar", "Comprar ou vender? Próxima pergunta.",
     "woman, black bob, bored, beauty mark, turtleneck"),
    # 16
    ("Já Acabou, Jéssica?", "Já acabou a queda, Bovespa?",
     "girl, brown ponytail, angry, braces"),
    # 17
    ("Super Boleto", "Venço todo mês, sem falta.",
     "despair, bags under eyes, white shirt, tie, messy hair"),
    # 18
    ("Ata", "Você explicou juros. Eu disse: ata.",
     "woman, short black hair, thousand yard stare, red dress"),
    # 19
    ("Cringe Man", "Dancinha de trader? Que vergonha.",
     "disgusted, brown parted hair, round glasses"),
    # 20
    ("Tiozão do Zap", "Encaminhada com frequência, lida por ninguém.",
     "old, bald, grey mustache, sunglasses on head, happy, polo"),
    # 21
    ("Bom Dia Grupo", "Bom dia! Que seu saldo floresça.",
     "old woman, flower crown, smile, floral dress"),
    # 22
    ("Taca-le Pau", "Desce a ladeira igual minhas ações.",
     "kid, backwards red cap, open mouth, happy, overalls"),
    # 23
    ("Chinelada Certeira", "Gastou no cartão? A havaiana voa.",
     "woman, bun, angry, apron, hoop earrings"),
    # 24
    ("Fui Tapeado", "Era pirâmide. Eu era a base.",
     "clown, sad, red afro"),
    # 25
    ("Confia no Pai", "Rende 10% ao dia. Confia.",
     "sunglasses, black quiff, goatee, smug, leather jacket"),
    # 26
    ("Lucro Imaginário", "Fiquei rico na planilha.",
     "thug life glasses, gold necklace, yellow cap, smirk"),
    # 27
    ("Segue o Líder", "Não sei aonde vai, mas tô indo.",
     "blonde quiff, college jacket, smile, square jaw"),
    # 28
    ("Tropa do Calvo", "Caiu o cabelo, não a carteira.",
     "bald, brown beard, happy, thick eyebrows"),
    # 29
    ("Mulher Cuscuz", "Na alta ou na baixa, sustento a casa.",
     "woman, yellow hair, space buns, happy, freckles"),
    # 30
    ("Homem Pão de Queijo", "Quentinho por fora, derretido na baixa.",
     "round face, double chin, blond curly hair, happy, dimples"),
    # 31
    ("Até Prefiro", "Perdi tudo? Até prefiro.",
     "messy blond hair, smile, dimples, green hoodie"),
    # 32
    ("Morango do Amor", "Caro, doce e já saiu de moda.",
     "girl, red bob, heart glasses, freckles, smile"),
    # 33
    ("Só Observo", "Não invisto. Só assisto.",
     "black hood, big eyes, thousand yard stare"),
    # 34
    ("Deu Ruim", "Era pra ser longo prazo.",
     "spiky black hair, scared, band aid, sweating"),
    # 35
    ("Que Deselegante", "Investir de chinelo? Que deselegante.",
     "top hat, monocle, curly mustache, disgusted, black suit"),
    # 36
    ("Vai Dar Namoro", "Eu e a renda fixa: match!",
     "rose in mouth, smirk, black parted hair, red open shirt"),
    # 37
    ("Será?", "Vai subir? Será?",
     "grey parted hair, raised eyebrow, smirk, black suit"),
    # 38
    ("Sapo Triste", "Comprei na alta, chorei na baixa.",
     "green skin, bald, sad, sobbing, big eyes"),
    # 39
    ("Gato Vesgo", "Um olho no lucro, outro no prejuízo.",
     "orange cat ears, orange hair, surprised, freckles, round eyes"),
    # 40
    ("Senhora?", "Senhora, e essa fatura aqui?",
     "woman, brown bob, surprised, raised eyebrow, red jacket"),
    # 41
    ("Sabor Energético", "Aposta alta, sabor energético.",
     "spiky green hair, happy, big eyes, black tank top, stubble"),
    # 42
    ("Inimigo do Desemprego", "Três empregos e um sonho.",
     "hard hat, tired, stubble, bags under eyes, overalls"),
    # 43
    ("Lobo-Guará de 200", "Raro de ver, difícil de guardar.",
     "fox ears, orange hair, long beard, angry"),
    # 44
    ("Que Xou É Esse?", "Que Xou é esse no meu extrato?",
     "girl, blonde pigtails, angry, bow, pink dress"),
    # 45
    ("Cancelado", "Investi errado e me cancelaram.",
     "emo, black hair, sad, sobbing, lip ring"),
    # 46
    ("Modo Avião", "Crise? Tava sem sinal.",
     "asleep, headphones, purple hoodie, messy hair"),
    # 47
    ("Áudio de 7 Minutos", "Resumindo em só mais sete minutos...",
     "headset, open mouth, curly hair, happy"),
    # 48
    ("Biscoiteiro", "Comprei a ação só pelos likes.",
     "pink tank top, smirk, blonde quiff, earring, cheekbones"),
    # 49
    ("Farofeiro Real", "Levo frango, farofa e dividendos.",
     "crown, sunglasses, tan skin, yellow tank top, happy"),
    # 50
    ("Caneta Azul", "Caneta azul, saldo vermelho.",
     "black mustache, short black hair, pencil behind ear, smile, blue polo"),
    # 51
    ("Xepa da Feira", "Compro no fim da feira e da bolsa.",
     "woman, dark skin, red bandana, green apron, smile"),
    # 52
    ("Cafezinho Infinito", "Durmo quando o mercado fechar.",
     "surprised, big eyes, messy brown hair, bags under eyes"),
    # 53
    ("Coach Quântico", "Seu saldo é só uma vibração.",
     "bald, headset, black turtleneck, happy, goatee"),
    # 54
    ("Primo do Primo Rico", "Quase herdeiro. Quase.",
     "top hat, gold necklace, pipe, smug, purple suit"),
    # 55
    ("Estagiário do Mês", "Pago em experiência, invisto em café.",
     "young, rucksack, big ears, scared, white shirt, badge"),
    # 56
    ("Uva Passa no Arroz", "Ninguém pediu, mas eu tô na carteira.",
     "purple skin, purple afro, smug"),
    # 57
    ("Vó do Crochê", "Ponto a ponto, faço meu patrimônio.",
     "grandma, grey bun, pink scarf, reading glasses, smile"),
    # 58
    ("Pai de Planta", "Rego todo dia. A ação não cresce.",
     "flower behind ear, long brown beard, bun, green overalls, smile"),
    # 59
    ("Print Eterno", "Apagou? Já tirei print.",
     "woman, red beret, pink bob, smirk, beauty mark"),
    # 60
    ("Segunda-Feira Man", "Hoje não. Amanhã também não.",
     "tired, bags under eyes, messy black hair, grey hoodie"),
    # 61
    ("Doutor Fake News", "Fonte: vozes da minha cabeça.",
     "stethoscope, goatee, fedora, smug, white coat"),
    # 62
    ("Fiscal de Wi-Fi", "Pagou a mensalidade? Então desconecta.",
     "cop, black mustache, angry"),
    # 63
    ("Marmita Gelada", "Economizo no almoço, gasto no delivery.",
     "blue skin, pom pom beanie, scarf, sad"),
    # 64
    ("Air Fryer Girl", "Parcelei em 12 e já queimou.",
     "woman, orange hair, high ponytail, apron, happy"),
    # 65
    ("Tubarão de Piscina", "Grande investidor. No raso.",
     "grey skin, fangs, blue mohawk, happy"),
    # 66
    ("Viking do Cheque Especial", "Já conquistei todo o limite.",
     "viking, armor, long blond beard, angry"),
    # 67
    ("Rainha do Drama", "Caiu 0,1%. Meu mundo acabou.",
     "woman, white hair, afro puffs, despair, sobbing, make up"),
    # 68
    ("Unicórnio Falido", "Já vali um bilhão. No slide.",
     "girl, long wavy pink hair, horns, sad, pale"),
    # 69
    ("Panquequinha de Banana", "Fit na dieta, pesada na fatura.",
     "woman, blonde high ponytail, happy, freckles, yellow tank top"),
    # 70
    ("Six Seven", "Rendeu seis? Rendeu sete?",
     "kid, black curly hair, headband, open mouth, happy, purple tank top"),
    # 71
    ("Amei, Amei", "Amei essa taxa. Amei mesmo.",
     "woman, long black hair, smug, hoop earrings, full lips"),
]
