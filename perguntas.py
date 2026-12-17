"""Conteúdo do Plantão do Bolso. Edite à vontade.

Toda pergunta tem só 2 opções, A e B, e todos veem no telão a escolha de cada herói.
- "entra": 1 aparece nas três durações; 2, na média e na completa; 3, só na completa;
- "cena": o cenário do telão, pelo nome em CENAS, no arquivo static/cenarios.js;
- fato (É fato / É boato) e conta têm resposta certa;
- dilema é para pensar: não tem certo e não entra na estimativa. A "licao" devolve uma provocação, nunca uma bronca;
- sobre é pessoal e não tem certo. Pergunte se a pessoa SABE o número, nunca qual é: a resposta fica à vista.
- "ponto" é a opção que soma na estimativa final: a certa ou, nas pessoais, a de quem já conhece os próprios números.
"""

DURACOES = {
    "rapida": {"nome": "Rápida", "nivel": 1, "conversas": False, "mesas": False, "resumo": "O essencial, sem parar"},
    "media": {"nome": "Média", "nivel": 2, "conversas": False, "mesas": True, "resumo": "Mais perguntas e missão em mesas"},
    "completa": {"nome": "Completa", "nivel": 3, "conversas": True, "mesas": True, "resumo": "Tudo, com conversa a cada rodada"},
}

# Primeira pergunta, já para pensar: não entra na estimativa.
ABERTURA = {"texto": "Quando o assunto é dinheiro, quem fala mais alto em você?", "opcoes": ["A cabeça", "O coração"], "cena": "ventania"}

FATO = ["É fato", "É boato"]


def fato(cena, entra, texto, verdade, licao):
    return {"cena": cena, "entra": entra, "tipo": "fato", "texto": texto, "opcoes": FATO, "certa": 0 if verdade else 1, "ponto": 0 if verdade else 1, "licao": licao}


def conta(cena, entra, texto, opcoes, certa, licao):
    return {"cena": cena, "entra": entra, "tipo": "conta", "texto": texto, "opcoes": opcoes, "certa": certa, "ponto": certa, "licao": licao}


def sobre(cena, entra, texto, opcoes, licao, ponto=None):
    """opcoes: [(texto, manchete se for a mais votada)]. Sem ponto, é só opinião."""
    return {"cena": cena, "entra": entra, "tipo": "sobre", "texto": texto, "opcoes": [o for o, _ in opcoes],
            "manchetes": [m for _, m in opcoes], "licao": licao, "ponto": ponto}


def dilema(cena, entra, texto, opcoes, licao):
    return {**sobre(cena, entra, texto, opcoes, licao), "tipo": "dilema"}


# As perguntas foram revistas por quatro olhares: comportamento, inclusão, dinâmica de turma e redação.
# Ao criar outra, confira: quem não tem dívida, emprego, cartão ou reserva consegue responder sem mentir e sem passar vergonha?
# Números das notícias conferidos em 16/12/2026. Os do Banco Central e FGC vieram de notícias: confira no relatório antes de citar.
RODADAS = [
    {"nome": "Renda", "numero": "5,1%", "noticia": "é a taxa de desemprego no Brasil. A renda média do trabalho é de R$ 3.812.",
     "gancho": "E a sua renda, você conhece?", "fonte": "IBGE, Pnad Contínua, agosto a outubro de 2026. Média nacional.",
     "conversa": "O que dá para combinar em casa antes de um dinheiro extra chegar?",
     "passo": "Descubra quanto cai na sua conta em um mês normal.",
     "perguntas": [
         dilema("holerite", 1, "Um trabalho paga mais. O outro deixa mais tempo livre. Qual você escolhe?",
               [("O que paga mais", "Turma enriquece e marca a soneca para 2041"), ("O que deixa tempo", "Turma ganha a tarde e não sabe onde estacionar")],
               "Dinheiro compra tempo, e tempo vira dinheiro. Qual dos dois está em falta hoje?"),
         sobre("lar", 1, "Você sabe quanto dinheiro chegou até você no mês passado?",
               [("Ainda não sei", "Quanto entrou? A reportagem também quer saber"), ("Sei", "Turma sabe o total e não aceita provocação")],
               "Vale salário, bico, pensão ou ajuda. Se varia, use a média dos últimos meses.", 1),
         conta("mercado", 2, "O dinheiro do mês subiu 4%, e os preços, 5%. Agora ele compra...", ["Mais que antes", "Menos que antes"], 1,
               "Ele cresceu, mas os preços correram mais. O que importa é quanto ele compra."),
         dilema("quintal", 2, "Quando você era criança, dinheiro era assunto de quem?",
               [("De todo mundo", "Criança de 8 anos dava palpite no orçamento"), ("Só dos adultos", "Adultos cochichavam. A criança ouvia atrás da porta")],
               "O que você quer manter daquele tempo, e o que quer mudar?"),
         dilema("aeroporto", 3, "Chegou um dinheiro extra. Quando você escolhe o destino dele?",
               [("Antes de chegar", "Dinheiro extra desembarca com crachá e função"), ("Na hora", "Dinheiro extra é visto entrando. Ninguém viu sair")],
               "Para onde foi o último dinheiro que você não esperava?"),
         dilema("caixa", 3, "Quando entra dinheiro, você pensa primeiro em quem?",
               [("Em mim", "Turma olha no espelho e diz: hoje é por minha conta"), ("Nos outros", "Dinheiro cai na conta e já sai para fazer visita")],
               "Cuidar dos outros conta. Cuidar de você também. Quem anda esperando a vez?"),
         dilema("festa", 3, "Se você ganhasse uma bolada, o que faria primeiro?",
               [("Contaria para alguém", "Segredo da bolada dura quatro minutos"), ("Ficaria bem quieto", "Turma fica rica e diz que está tudo igual")],
               "Contar ou calar também é decisão de dinheiro. Quem participa das suas?"),
     ]},
    {"nome": "Gastos", "numero": "1º passo", "noticia": "é anotar o que entra e o que sai, e comparar com o que foi planejado.",
     "gancho": "Você sabe para onde o seu foi?", "fonte": "Recomendação do Banco Central, área de Cidadania Financeira.",
     "conversa": "Qual despesa tem data marcada e, mesmo assim, sempre parece surpresa?",
     "passo": "Anote todos os gastos por 7 dias, sem se julgar.",
     "perguntas": [
         dilema("relogios", 1, "E se o preço viesse em horas de trabalho, e não em reais?",
               [("Eu compraria igual", "Tênis custa três dias, e a turma amarra o cadarço feliz"), ("Eu compraria menos", "Cafezinho de 40 minutos é devolvido com educação")],
               "Preço também é tempo de vida. Que compra valeu cada hora?"),
         sobre("investigacao", 1, "Sem olhar nada: você sabe, por alto, quanto gastou no mês passado?",
               [("Sei", "Turma sabe quanto gastou e dorme tranquila"), ("Ainda não sei", "Gasto do mês passado está foragido")],
               "Uma olhada por semana no extrato já tira o susto do fim do mês.", 0),
         dilema("chuva", 1, "Depois de um dia ruim, o que anima mais você?",
               [("Comprar um mimo", "Dia ruim termina com pacote na porta"), ("Algo de graça", "Banho demorado cura a turma e não cobra frete")],
               "Às vezes falta o mimo, às vezes falta descanso. Como você percebe a diferença?"),
         dilema("shopping", 2, "Elogiaram a sua roupa, e ela foi baratinha. Você conta o preço?",
               [("Conto com orgulho", "Turma mostra a etiqueta antes de dizer obrigado"), ("Só agradeço", "Turma agradece e guarda o segredo na gola")],
               "O que você compraria igual, mesmo se ninguém reparasse?"),
         sobre("sofa", 2, "Você sabe quantas assinaturas mensais tem? Nenhuma também vale.",
               [("Ainda não sei", "Turma descobre que banca três streamings e meio"), ("Sei", "Nenhuma assinatura escapa da turma")],
               "Uma assinatura de R$ 30 esquecida custa R$ 360 por ano.", 1),
         dilema("cinema", 3, "O filme é chato, mas o ingresso já foi pago. O que você faz?",
               [("Fico até o fim", "Turma ronca, mas honra o ingresso"), ("Vou embora", "Turma foge do filme e leva a pipoca")],
               "O dinheiro já foi. O que ainda dá para escolher é o seu tempo."),
         dilema("balanca", 3, "Com o mesmo dinheiro, o que vale mais para você?",
               [("Algo que dura", "Turma escolhe o sofá e chama todo mundo para sentar"), ("Um dia para lembrar", "Passeio acaba domingo e rende assunto até dezembro")],
               "As duas escolhas valem. Que gasto antigo ainda dá alegria a você?"),
         dilema("entregas", 3, "O que incomodaria mais você?",
               [("Comprar e me arrepender", "Arrependimento chega antes da encomenda"), ("Não comprar e ficar pensando", "Carrinho abandonado ainda manda mensagem")],
               "Espere um dia. O que você ainda quer amanhã conta outra história."),
     ]},
    {"nome": "Reserva", "numero": "31%", "noticia": "dos brasileiros não têm reserva de emergência. Só 26% aguentariam mais de seis meses.",
     "gancho": "Quanto sossego cabe em uma reserva?", "fonte": "Anbima e Datafolha, Raio X do Investidor, 9ª edição. Entrevistas em novembro de 2025.",
     "conversa": "Qual seria uma boa primeira decisão nas primeiras 24 horas de um imprevisto?",
     "passo": "Some o essencial do mês e divida a sua reserva por esse valor.",
     "perguntas": [
         sobre("ampulheta", 1, "Você sabe quanto custa um mês seu, só com o essencial?",
               [("Ainda não sei", "Essencial do mês pede para ser apresentado"), ("Sei", "Turma separa o essencial sem piscar")],
               "Some moradia, comida, contas e remédios, mesmo que alguém ajude a pagar.", 1),
         fato("emergencia", 1, "O limite do cartão de crédito faz parte da reserva de emergência.", False, "Limite é dinheiro emprestado: usou, virou dívida. Reserva é dinheiro seu, fácil de sacar."),
         dilema("quarto", 1, "Para você, dinheiro guardado é mais o quê?",
               [("Sossego", "Travesseiro da turma pede aposentadoria"), ("Liberdade", "Turma ensaia um “não” educado no espelho")],
               "Cada pessoa dá um sentido ao dinheiro. De onde veio o seu?"),
         dilema("aula", 2, "O que você queria ter aprendido mais cedo sobre dinheiro?",
               [("A guardar", "Cofrinho da infância pede uma segunda chance"), ("A dizer não", "Turma treina o não e erra por educação")],
               "Ainda dá tempo de aprender, e de ensinar a alguém mais novo. Quem seria?"),
         dilema("demissao", 2, "Em um aperto de dinheiro, o que seria mais a sua cara?",
               [("Pedir ajuda", "Turma pede ajuda e ganha carona, café e conselho"), ("Resolver sem contar", "Turma diz “tudo bem” com a sobrancelha tremendo")],
               "Ter com quem contar também é uma reserva. Para quem você ligaria primeiro?"),
         conta("cofre", 3, "No dinheiro para emergência, o que importa mais?", ["Render mais", "Sacar rápido"], 1,
               "Emergência não espera vencimento. Primeiro facilidade para sacar, depois rendimento."),
         dilema("canteiro", 3, "Guardar dinheiro, para você, tem mais cara de quê?",
               [("De cuidado", "Turma rega a moeda e conversa com ela"), ("De sacrifício", "Moeda entra no vaso, e a turma acena com lenço")],
               "O que faria guardar parecer menos castigo e mais presente?"),
     ]},
    {"nome": "Dívidas", "numero": "81,8%", "noticia": "das famílias têm dívidas a vencer. Com conta atrasada são 29,2%.",
     "gancho": "Dever e atrasar são coisas diferentes.", "fonte": "CNC, pesquisa Peic, novembro de 2026. Capitais e Distrito Federal.",
     "conversa": "O que ajuda alguém a encarar o total das dívidas sem se assustar?",
     "passo": "Liste as dívidas em um só lugar: valor, juros e vencimento.",
     "perguntas": [
         dilema("lanchonete", 1, "Um amigo pede dinheiro emprestado. O que seria mais difícil?",
               [("Dizer não", "Turma diz sim e passa a noite acordada"), ("Cobrar depois", "Amigo some do grupo. O empréstimo também")],
               "Combinar o prazo antes protege o dinheiro e a amizade."),
         dilema("vitrine", 1, "Você quer muito uma coisa cara. Como prefere comprar?",
               [("Juntar e esperar", "Turma junta com calma, e a TV sai de linha"), ("Levar e parcelar", "Sofá chega hoje. A última parcela, na outra Copa")],
               "Um caminho cobra paciência. O outro ocupa os próximos meses. Qual pesa menos?"),
         sobre("boletos", 1, "Você sabe quais contas da sua casa vencem esta semana?",
               [("Sei", "Nenhum vencimento pega a turma de pijama"), ("Ainda não sei", "Conta da semana passa de óculos escuros")],
               "Contas em um só lugar, com a data ao lado, dão menos susto.", 0),
         fato("iceberg", 2, "Pagar só o mínimo da fatura evita juros sobre o resto.", False, "O que fica sem pagar é financiado e vira dívida com juros."),
         dilema("emdia", 2, "Falar de dinheiro com quem você gosta é...",
               [("Fácil", "Orçamento ganha cadeira na mesa do jantar"), ("Difícil", "Alguém falou em dinheiro, e todos foram lavar a louça")],
               "Que conversa sobre dinheiro você vem deixando para depois?"),
         dilema("trem", 3, "Uma conta do mês sumiu para sempre. O que você faz com esse dinheiro?",
               [("Guardo", "Conta vai embora, e o cofrinho acena da estação"), ("Aproveito", "Conta vai embora, e a pizza assume o cargo")],
               "Conta que acaba abre uma vaga. Quem você contrata para o lugar dela?"),
         conta("academia", 3, "Duas dívidas em dia e sobrou um dinheiro. Quitar qual costuma economizar mais?", ["A de juros mais altos", "A mais antiga"], 0,
               "É a de juros mais altos que cresce mais rápido. Compare pelo Custo Efetivo Total, o CET."),
         dilema("onibus", 3, "O passeio da turma ficou caro. O que é mais difícil para você?",
               [("Dizer que ficou caro", "“Está caro” trava na garganta e perde o ônibus"), ("Ficar de fora", "Turma vê as fotos do passeio e dá zoom em todas")],
               "Com quem dá para dizer “desta vez, não” sem inventar desculpa?"),
         dilema("neve", 3, "Quando aparece um problema de dinheiro, você costuma...",
               [("Encarar na hora", "Turma enfrenta o problema ainda de pijama"), ("Esperar esfriar", "Problema esfria e vira boneco de neve")],
               "Calma ajuda, mas juros não esperam: a 10% ao mês, uma dívida dobra em 8 meses."),
     ]},
    {"nome": "Futuro", "numero": "14,3%", "noticia": "acertaram uma conta de juros simples em uma pesquisa nacional.",
     "gancho": "Conta se aprende. E o futuro, como você imagina?", "fonte": "Banco Central e FGC, pesquisa de letramento financeiro, 2023.",
     "conversa": "Que pergunta você faria antes de confiar em uma promessa de ganho?",
     "passo": "Escolha um objetivo e escreva o valor e o prazo.",
     "perguntas": [
         fato("golpe", 1, "Se aparece o número do banco na tela, a ligação é mesmo do banco.", False, "O número na tela pode ser falsificado. Desligue e ligue você para o canal oficial."),
         dilema("alvo", 2, "Em um plano com dinheiro, o que é mais difícil para você?",
               [("Começar", "Plano começa segunda. Falta dizer de qual mês"), ("Continuar", "Plano larga bem e para na primeira sombra")],
               "Para começar, diminua o passo. Para continuar, marque um dia no mês."),
         dilema("jardim", 2, "Lá na frente, o que você lamentaria mais?",
               [("Ter aproveitado pouco", "Turma promete usar a louça de visita hoje"), ("Ter guardado pouco", "Turma planta hoje e conversa com a muda")],
               "Qual desses arrependimentos as suas escolhas deste mês estão regando?"),
         fato("circo", 2, "Promessa de ganho alto, garantido e sem risco é sinal de alerta.", True, "Ganho alto vem com risco. Confira a empresa no canal oficial antes de mandar dinheiro."),
         fato("cassino", 3, "Aposta on-line é uma forma confiável de complementar a renda.", False, "Aposta é gasto, não renda. O ganho de ontem não garante o de amanhã."),
         dilema("biblioteca", 3, "Para cuidar melhor do seu dinheiro, o que ajudaria mais?",
               [("Saber o que fazer", "Turma procura o manual do próprio bolso"), ("Fazer o que já sei", "Turma sabe tudo. A prática pediu mais um dia")],
               "Se falta saber, faça uma pergunta. Se falta fazer, diminua o passo."),
         dilema("feira", 3, "Em uma decisão importante de dinheiro, você costuma...",
               [("Decidir rápido", "Turma decide antes de ouvir o preço"), ("Pensar até demais", "Turma pensa tanto que a feira acaba")],
               "Pressa pode custar caro. Demora também. Qual das duas já custou mais para você?"),
         dilema("futuro", 1, "Chega uma mensagem sua de daqui a dez anos. O que ela diz?",
               [("Valeu por tudo", "Mensagem do futuro chega com figurinha de coração"), ("Precisamos conversar", "Você do futuro digita… e apaga… e digita")],
               "Que mensagem você gostaria de receber? Ela começa a ser escrita esta semana."),
     ]},
]

# Última pergunta: a ação que cada um leva para casa. Não entra na estimativa.
COMPROMISSO = {"texto": "O que você vai fazer nos próximos 30 dias?", "opcoes": ["Olhar os meus números", "Conversar sobre dinheiro"], "cena": "caderno"}

MISSAO = "Qual resposta mais surpreendeu vocês? Combinem uma dica para contar à turma."
