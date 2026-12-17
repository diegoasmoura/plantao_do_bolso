"""Conteúdo do De Olho no Bolso. Edite à vontade: lugares, perguntas, contas e explicações.

Cada lugar tem dois cenários ("cenas": o da pergunta e o do desafio, desenhados em CENAS, em static/pecas.js), uma pergunta sobre a própria pessoa
(anônima, sem certo ou errado) e um desafio que vale 1 mês de fôlego.
- "sabe": opções que mostram que a pessoa conhece aquele número (só para o raio-x e o retrato)
- "certa": posição da resposta certa, contando do zero
- "tempos": segundos da pergunta, do resultado, do desafio e da explicação

Fio condutor: o repórter Nestor Trocado saiu com R$ 50 e não sabe onde foram parar. Em cada lugar
aparece uma notinha ("plantao"): 5 + 7 + 10 + 8 + 12 + 8 = 50. Mudou um valor, refaça a conta regressiva.
"""

# Tela dividida: o herói de cada um anda para o lado escolhido, à vista de todos. Use só perguntas leves.
ABERTURA = {"texto": "Sumiram R$ 50 do bolso do repórter Nestor Trocado. Quem foi?", "opcoes": ["Foi o cafezinho", "Foi o próprio Nestor"]}

LUGARES = [
    {"cenas": ("cozinha", "academia"), "local": "da cozinha", "assunto": "Os gastos do mês",
     "entrada": "Saí com R$ 50 e já não acho. Começo as buscas pela geladeira.",
     "plantao": "Achada no bolso do repórter: notinha de café, R$ 5. Faltam R$ 45.",
     "tempos": (25, 9, 30, 14),
     "pergunta": "Se a geladeira perguntasse quanto você gastou no mês passado, você saberia?",
     "opcoes": ["Digo o valor na lata", "Chuto com muita convicção", "Só com o extrato do lado", "Fecho a porta e disfarço"], "sabe": {0},
     "manchetes": ["Turma diz o valor na lata, e a geladeira fica gelada", "Turma chuta com convicção, e o extrato pede revisão do lance", "Turma só fala na presença do extrato", "Turma fecha a porta, e a geladeira segue sem resposta"],
     "retrato": "sabem quanto gastaram no mês passado",
     "passo": "Abra o extrato e some o mês passado. Aproveite para achar um gasto esquecido.",
     "desafio": "Tio Valdir pagou 10 meses de academia a R$ 90 e foi 3 vezes, uma só para usar o bebedouro. Quanto custou cada ida?",
     "respostas": ["R$ 30", "R$ 90", "R$ 270", "R$ 300"], "certa": 3,
     "explicacao": "10 × 90 = R$ 900. Dividindo por 3 idas, dá R$ 300 cada. Mensalidade esquecida também sai do bolso."},
    {"cenas": ("mercado", "cartaz"), "local": "do mercado", "assunto": "As compras",
     "entrada": "A pista me trouxe ao mercado. Entrei só para olhar. Peguei cesta.",
     "plantao": "Repórter nega chocolate de R$ 7. O queixo confirma. Faltam R$ 38.",
     "tempos": (20, 9, 35, 14),
     "pergunta": "Você entrou no mercado “só para o pão”. Sabe quanto pode gastar?",
     "opcoes": ["Tenho um limite e cumpro", "Tenho, mas o biscoito não sabe", "Quem decide é o carrinho", "O caixa me dá a notícia"], "sabe": {0, 1},
     "manchetes": ["Turma cumpre o limite, e o biscoito chora na prateleira", "Limite da turma é visto fugindo pelo corredor do biscoito", "Carrinho assume o comando e segue para os congelados", "Caixa anuncia o total, e a fila inteira faz “eita”"],
     "retrato": "têm um limite antes de entrar no mercado",
     "passo": "Antes da próxima compra, anote um limite. Depois, compare com a nota.",
     "desafio": "Cartaz com 14 exclamações: leve 3 biscoitos por R$ 15. Avulso, cada um custa R$ 4. Quem leva os 3 pelo cartaz...",
     "respostas": ["Economiza R$ 3", "Paga R$ 3 a mais", "Economiza R$ 1", "Paga a mesma coisa"], "certa": 1,
     "explicacao": "3 × 4 = R$ 12, e o cartaz cobra R$ 15. Exclamação não é desconto: compare o preço de cada um."},
    {"cenas": ("churrasco", "piscina"), "local": "do quintal", "assunto": "Os gastos pequenos",
     "entrada": "Senti cheiro de pastel. Vou investigar de perto. Bem de perto.",
     "plantao": "Pastel de R$ 10 era a prova. Repórter comeu a prova. Faltam R$ 28.",
     "tempos": (20, 9, 28, 14),
     "pergunta": "Lanche, delivery, churrasco: você sabe quanto isso leva do seu bolso por mês?",
     "opcoes": ["Sei o valor, com farofa e tudo", "Tenho uma ideia meio malpassada", "Sei que é muito. E que é bom", "O entregador sabe melhor que eu"], "sabe": {0},
     "manchetes": ["Turma sabe o valor de tudo, até do pão de alho", "Valor chega malpassado e volta para a grelha", "“É muito e é bom”, declara a turma, sem citar valores", "Entregador vira porta-voz dos gastos da turma"],
     "retrato": "sabem quanto vai nos gastos pequenos",
     "passo": "Anote por 7 dias os gastos pequenos. No fim, multiplique por 4.",
     "desafio": "Tio Valdir foi buscar só o gelo, R$ 12. Trouxe carvão, R$ 25, pão de alho, R$ 18, e boia de flamingo, R$ 60. Quanto deu?",
     "respostas": ["R$ 115", "R$ 103", "R$ 125", "R$ 97"], "certa": 0,
     "explicacao": "12 + 25 + 18 + 60 = R$ 115. O gelo era só R$ 12: o resto é o famoso “já que estou aqui”."},
    {"cenas": ("vitrine", "jacare"), "local": "da loja", "assunto": "As parcelas",
     "entrada": "O vendedor já me chamou de amigo. A investigação corre perigo.",
     "plantao": "Repórter compra chaveiro de R$ 8. Segue sem achar a chave. Faltam R$ 20.",
     "tempos": (20, 9, 32, 14),
     "pergunta": "Antes de mais uma parcelinha: sabe quanto já tem de parcelas no mês que vem?",
     "opcoes": ["Sei o valor: somos íntimos", "Tenho ideia, mas elas se juntam", "Só abrindo a fatura, com calma", "Perdi a conta na air fryer", "Zero parcelas: sou uma lenda"], "sabe": {0, 4},
     "manchetes": ["Turma chama cada parcela pelo nome e sabe o aniversário", "Parcelas se juntam, e a turma perde a chamada", "Turma abre a fatura devagar, com trilha de suspense", "Air fryer é procurada para esclarecer parcelas", "Zero parcelas: vendedor pede foto com a turma"],
     "retrato": "sabem quanto têm de parcelas no mês que vem",
     "passo": "Abra a fatura e some as parcelas que ainda vão chegar.",
     "desafio": "Tio Valdir quer um sofá em forma de jacaré: R$ 1.500 à vista ou 12 vezes de R$ 150. Quanto a mais custa parcelar?",
     "respostas": ["Nada", "R$ 150", "R$ 300", "R$ 450"], "certa": 2,
     "explicacao": "12 × 150 = R$ 1.800, ou R$ 300 a mais. A parcela parece mansa: olhe sempre o total."},
    {"cenas": ("oficina", "emdia"), "local": "da oficina", "assunto": "Os imprevistos",
     "entrada": "O mecânico me olhou e suspirou. E olha que eu vim de ônibus.",
     "plantao": "Cheirinho de carro, R$ 12. O ônibus inteiro agradece. Faltam R$ 8.",
     "tempos": (22, 9, 22, 14),
     "pergunta": "O mecânico olhou, fez “ixi” e cobrou R$ 1.000. De onde sai esse dinheiro?",
     "opcoes": ["Da reserva: ela treinou pra isso", "Do mês, bem apertadinho", "De parcela ou empréstimo", "Não sei. Também fiz “ixi”"], "sabe": {0, 1, 2},
     "manchetes": ["Reserva da turma entra em campo, e o mecânico aplaude", "Turma aperta o mês, e o mês pede para sair", "Conserto de hoje ganha participação nas próximas faturas", "Turma faz “ixi” em coro, e o mecânico se emociona"],
     "retrato": "sabem de onde sairia o dinheiro de um conserto",
     "passo": "Comece uma reserva para imprevistos com o valor que der. Pequena também conta.",
     "desafio": "O IPVA de R$ 960 vem todo ano, e todo ano Tio Valdir grita “de novo?!”. Para juntar em 12 meses, quanto guardar por mês?",
     "respostas": ["R$ 60", "R$ 80", "R$ 96", "R$ 120"], "certa": 1,
     "explicacao": "960 ÷ 12 = R$ 80 por mês. Gasto que vem todo ano não é imprevisto: dá para juntar aos poucos."},
    {"cenas": ("redacao", "circo"), "local": "do trabalho", "assunto": "A reserva",
     "entrada": "Voltei à redação. O chefe quer ver as notinhas. Todas elas.",
     "plantao": "Vaquinha do bolo do chefe, R$ 8. Caso encerrado: foi o repórter.",
     "tempos": (25, 11, 40, 16),
     "pergunta": "Se você perdesse o trabalho hoje, quanto tempo sua reserva duraria?",
     "opcoes": ["Até 1 mês: uma fatura", "De 1 a 3 meses: um verão", "De 3 a 6 meses: meia novela", "Mais de 6 meses: a novela toda", "Não sei, repórter. E a sua?"], "sabe": {0, 1, 2, 3},
     "manchetes": ["Repórter ouve a turma e corre para ver a própria reserva", "Reserva dura um verão, e o repórter já pede protetor solar", "Turma tem fôlego para meia novela; repórter, só o intervalo", "Reserva da turma dura mais que a obra aqui do estúdio", "Turma devolve a pergunta, e repórter finge falha no sinal"],
     "retrato": "têm noção de quanto tempo a reserva duraria",
     "passo": "Divida o que você tem guardado pelo que gasta por mês. Esse é o seu fôlego.",
     "desafio": "O circo fechou, e o palhaço Paçoca ficou sem o salário de R$ 4.000. Gasta R$ 2.000 por mês e tem R$ 8.000. Dura quanto?",
     "respostas": ["2 meses", "3 meses", "4 meses", "6 meses"], "certa": 2,
     "explicacao": "8.000 ÷ 2.000 = 4 meses. A conta usa o que ele gasta por mês, e não o salário que recebia."},
]

# Até que percentual de acerto vale cada grupo de manchetes do desafio, do maior para o menor.
MANCHETES_DESAFIO = [(80, ['Turma acerta em cheio, e a calculadora pede férias', 'Acerto geral: produção nega ensaio', 'Turma acerta tanto que Nestor pede autógrafo']),
 (50, ['Maioria acerta e já quer dar entrevista', 'Mais da metade acertou. Nestor contou nos dedos', 'Maioria resolve a conta antes do intervalo']),
 (29.9, ['Conta divide a turma ao vivo', 'Turma e conta saem empatadas do estúdio', 'Parte da turma acertou. A conta pede revanche']),
 (-1, ['Essa veio com pegadinha no bolso', 'Conta vence a rodada. Nestor também caiu', 'Essa derrubou até a calculadora do estúdio'])]
POUCAS_RESPOSTAS = ['Fontes preferem falar em off', 'Testemunhas pedem para não aparecer']
NENHUMA_RESPOSTA = "Silêncio no estúdio: até o microfone cochilou"
