// Telão de reportagem: conexão, elenco, letreiro e controles, comuns aos dois programas.
// A página define antes: telas {fase: () => html} e programa {ws, botoes, fim, responderam, info, notas}.
let e = null, url = '', senha = '', herois = [];
const calmo = matchMedia('(prefers-reduced-motion: reduce)');
const relogio = $('#tempo');
const elenco = fetch('/herois').then(r => r.json()).then(l => { herois = l; });
const chave = new URLSearchParams(location.search).get('chave') || '';
const con = conectar(() => programa.ws + '?chave=' + encodeURIComponent(chave), async m => {
  await elenco;
  if (m.tipo === 'erro') { $('#msg').textContent = m.texto; return; }
  const mudou = !e || e.fase !== m.fase || e.rodada !== m.rodada;
  if (mudou) liberado = performance.now() + 800;
  const antes = e; e = m; marcarTempo(m); $('#msg').textContent = '';
  if (mudou && programa.semCorte?.(antes, m)) { document.body.dataset.fase = m.fase; pintar(true); } // o palco continua: só a cena muda
  else if (mudou) trocarCena(m.fase, m.numero || m.rodada, m.fato == null ? '' : m.fato ? 'fato' : 'boato', () => pintar(true));
  else if (!cenaPendente) pintar(false);
});
function pintar(nova) {
  if (nova) trocarTela();
  if (e.fase === 'lobby') atualizarLobby(nova);
  if ($('#plateia')) atualizarVotos();
  if ($('#racha')) atualizarRacha();
  if (programa.turma) atualizarTurma();
  programa.aoPintar?.(nova);
  $('#info').innerHTML = e.fase === 'lobby' ? `${e.total} de ${e.maximo} na sala · ${e.jogadores.length} já ${e.jogadores.length === 1 ? 'escolheu' : 'escolheram'}`
    : programa.info(e);
  $('#auto').textContent = e.automatico ? 'Pausar avanço' : 'Avanço automático';
  $('#avancar').textContent = programa.botoes[e.fase] || 'Avançar';
  $('#avancar').hidden = $('#auto').hidden = e.fase === programa.fim;
  $('#reiniciar').hidden = e.fase === 'lobby'; if ($('#rever')) $('#rever').hidden = e.fase !== 'lobby';
}
fetch('/endereco?chave=' + encodeURIComponent(chave)).then(r => r.json()).then(d => { url = d.url; senha = d.senha || ''; mostrarUrl(); });
// Trava curta: um clique duplo não pode pular a tela que acabou de abrir.
let liberado = 0;
$('#avancar').onclick = () => {
  if (performance.now() < liberado) return;
  liberado = performance.now() + 800; con.enviar({acao:'avancar', fase:e.fase, rodada:e.rodada, ...(e.fase === 'lobby' && programa.aoComecar?.())});
};
$('#auto').onclick = () => con.enviar({acao:'automatico'});
$('#reiniciar').onclick = () => confirm('Voltar ao início e zerar a partida?') && con.enviar({acao:'reiniciar'});

function trocarTela() {
  $('#vaga-tempo').append(relogio); // o relógio é um só: sai da tela antes de ela ser trocada
  $('#app').innerHTML = telas[e.fase]();
  $('#relogio-grande')?.append(relogio);
  if (programa.turma) $('#app').append(turma);
  encaixar();
  mostrarUrl();
}
// O título encolhe só o necessário para nada ser cortado, ao abrir a tela e ao mudar o tamanho da janela.
function encaixar() {
  const app = $('#app'), h = app.querySelector('.manchete h1,.noticia h1,.chamada h1,.calculo h1,.tv h1'); if (!h) return;
  const passa = x => x.scrollHeight > x.clientHeight + 1 || x.scrollWidth > x.clientWidth + 1;
  h.style.fontSize = '';
  const cheio = parseFloat(getComputedStyle(h).fontSize);
  if (h.closest('.tv')) { for (let f = 1; f > .5 && (passa(h.parentElement) || h.scrollWidth > h.clientWidth + 1); f -= .04) h.style.fontSize = cheio * f + 'px'; return; }
  for (let f = 1; f > .45 && ([h, h.parentElement, app.firstElementChild].some(passa) || app.firstElementChild.getBoundingClientRect().bottom > app.getBoundingClientRect().bottom); f -= .04) h.style.fontSize = cheio * f + 'px';
}
addEventListener('resize', encaixar);
function mostrarUrl() {
  const x = $('#url'); if (!x) return;
  if ($('#senha')) $('#senha').textContent = senha;
  x.textContent = url; x.classList.toggle('longa', url.length > 27);
}
// Encolhe só os textos longos, para caberem em uma linha de `largura` rem.
const caber = (texto, maximo, largura, letra = .44) => `--f:${Math.min(maximo, largura / (texto.length * letra)).toFixed(2)}rem`;

/* ---------- lobby: elenco ---------- */
const celulas = new Map(); // herói -> botão na parede de monitores
let chegadas = [], noAr = null, noArNovo = false, proxima = null;

function atualizarLobby(refazer) {
  const parede = $('.parede'), js = e.jogadores, ids = new Set(js.map(j => j.heroi));
  if (refazer) { celulas.clear(); chegadas = []; noAr = null; }
  for (const [h, el] of celulas) if (!ids.has(h)) { el.remove(); celulas.delete(h); }
  const lugares = [12, 24, 36, 60].find(c => c >= js.length) || js.length;
  js.forEach((j, i) => {
    let el = celulas.get(j.heroi);
    if (!el) {
      el = document.createElement('button');
      el.className = 'monitor'; el.title = `Remover ${j.nome}`;
      el.innerHTML = `${avatar(j)}<span>${j.nome}</span>`;
      el.onclick = () => confirm(`Remover este herói? (${j.nome})`) && con.enviar({acao:'remover', heroi:j.heroi});
      celulas.set(j.heroi, el);
      if (!refazer) {
        el.classList.add('novo'); el.onanimationend = () => el.classList.remove('novo');
        chegadas.push(j.heroi);
        parede.querySelector('.vazio')?.remove();
      }
    }
    el.classList.toggle('fora', !j.online);
    if (parede.children[i] !== el) parede.insertBefore(el, parede.children[i] || null);
  });
  let vazios = parede.querySelectorAll('.vazio');
  for (let i = js.length + vazios.length; i > lugares && vazios.length; i--) parede.lastElementChild.remove();
  const livres = herois.filter(h => !ids.has(h.heroi));
  for (let i = parede.children.length; i < lugares; i++) {
    parede.insertAdjacentHTML('beforeend', `<div class="monitor vazio" aria-hidden="true">${avatar(livres[(i * 7) % livres.length])}</div>`);
  }
  arrumarParede(lugares);
  const escolhendo = e.total - js.length;
  $('#escolhendo').textContent = escolhendo > 0 ? `${escolhendo} no camarim, escolhendo` : js.length ? '' : 'Todas as vagas abertas';
  lembrarElenco([...ids]);
  chegadas = chegadas.filter(h => ids.has(h)).slice(-12); // numa avalanche, os demais aparecem no rodízio
  if (noAr === null || !ids.has(noAr) || (chegadas.length && !noArNovo)) girarDestaque();
}
// Escolhe as colunas que deixam os rostos maiores e preenche a área toda.
function arrumarParede(n = $('.parede').children.length) {
  const p = $('.parede');
  // Até 36 os nomes cabem (com o destaque menor); acima disso ficam só os rostos e o rodízio acelera.
  $('.estudio').classList.toggle('compacto', n > 24 && n <= 36);
  p.classList.toggle('medio', n > 12); p.classList.toggle('so-rosto', n > 36);
  const L = p.clientWidth, A = p.clientHeight;
  let melhor = 0, col = 1;
  for (let c = 1; c <= n; c++) {
    if (n % c && n <= 60) continue;
    const lado = Math.min(L / c, A / Math.ceil(n / c));
    if (lado > melhor) { melhor = lado; col = c; }
  }
  p.style.setProperty('--col', col);
}
addEventListener('resize', () => e?.fase === 'lobby' && arrumarParede());

// Quem chega ganha o destaque; sem novidade, o elenco se reveza no ar.
function girarDestaque() {
  clearTimeout(proxima);
  if (e.fase !== 'lobby') return;
  const ids = e.jogadores.map(j => j.heroi), novo = chegadas.length > 0;
  const h = novo ? chegadas.shift() : ids[(ids.indexOf(noAr) + 1) % ids.length];
  if (h === undefined) { noAr = null; noArNovo = false; $('#destaque').innerHTML = semElenco; marcarNoAr(); return; }
  const repete = h === noAr && novo === noArNovo;
  noAr = h; noArNovo = novo; marcarNoAr();
  if (!repete) {
    const tira = new Image();
    tira.onload = tira.onerror = () => { if (noAr === h && $('#destaque')) $('#destaque').innerHTML = destaque(herois[h], novo); };
    tira.src = `/static/herois/${h}-${novo ? 'vitoria' : 'base'}.webp`;
  }
  proxima = setTimeout(girarDestaque, novo ? (chegadas.length > 3 ? 1600 : 4000) : ids.length > 36 ? 3000 : 5500);
}
function marcarNoAr() { for (const [h, el] of celulas) el.classList.toggle('no-ar', h === noAr); }
const destaque = (h, novo) => `<div class="tela">${avatar(h, {vivo:true, humor: novo ? 'vitoria' : ''})}</div>
  <div class="tarja"><span class="selo">${novo ? 'Acabou de chegar' : 'No ar agora'}</span>
  <h2 style="${caber(h.nome, 5.2, 43)}">${h.nome}</h2><p style="${caber(h.frase, 2.3, 45, .54)}">“${h.frase}”</p></div>`;
const semElenco = `<div class="tela chuvisco"><b>?</b></div><div class="tarja"><span class="selo">Procura-se</span>
  <h2 style="--f:4rem">Elenco para entrar no ar</h2><p style="--f:2rem">Não exige experiência. Nem dinheiro de verdade.</p></div>`;

/* ---------- plateia: quem falta votar fica na tela; votou, sai com um número de circo ---------- */
function atualizarVotos() {
  const p = $('#plateia'), vs = e.votantes, faltam = vs.filter(v => !v.votou), primeira = !p.lugares;
  const lugares = p.lugares ??= new Map();
  for (const [h, el] of lugares) if (!vs.some(v => v.heroi === h)) { el.remove(); lugares.delete(h); }
  for (const v of vs) {
    const el = lugares.get(v.heroi);
    if (!v.votou && !el) {
      const novo = document.createElement('span');
      novo.innerHTML = avatar(v); p.append(novo); lugares.set(v.heroi, novo);
    } else if (v.votou && el && !el.classList.contains('votou')) {
      el.classList.add('votou', 'ef' + v.heroi % 5);
      el.onanimationend = ev => { if (ev.target !== el) return; el.remove(); lugares.delete(v.heroi); fecharPlateia(); };
    }
  }
  if (primeira) { arrumarPlateia(); encaixar(); }
  fecharPlateia();
  $('#confirmados').innerHTML = `<b>${vs.length - faltam.length}</b> de ${vs.length} ${programa.responderam}`;
  $('#medidor').style.width = `${vs.length ? (1 - faltam.length / vs.length) * 100 : 0}%`;
}
function fecharPlateia() {
  const p = $('#plateia'); if (!p?.lugares) return;
  p.dataset.aviso = p.lugares.size ? '' : e.votantes?.length ? 'Todo mundo votou!' : 'Nenhum celular conectado agora.';
}
// O maior rosto que cabe em até duas fileiras (três em janela em pé).
function arrumarPlateia() {
  const p = $('#plateia'); if (!p?.lugares || !e.votantes) return;
  const rem = parseFloat(getComputedStyle(document.documentElement).fontSize), L = p.clientWidth / rem, n = Math.max(e.votantes.length, 1);
  let lado = 0;
  for (let f = 1; f <= (L < 70 ? 3 : 2); f++) lado = Math.max(lado, Math.min(L / Math.ceil(n / f) - .35, (programa.plateia || 6.6) / f + (f > 1 ? .4 : 0)));
  p.style.setProperty('--lado', lado + 'rem');
}
addEventListener('resize', arrumarPlateia);

// Desenhado uma vez em canvas: imagem comum o navegador descarta quando o telão fica em segundo plano, e o herói sumia.
function retrato(h) {
  const c = document.createElement('canvas'), im = new Image();
  im.onload = () => { // contorno creme, para o herói se destacar de qualquer cenário
    const w = c.width = im.naturalWidth, h = c.height = im.naturalHeight, g = c.getContext('2d', {willReadFrequently:true}), s = document.createElement('canvas'), k = s.getContext('2d'), m = w * .03;
    s.width = w; s.height = h; k.drawImage(im, m, m, w - 2 * m, h - m); k.globalCompositeOperation = 'source-in'; k.fillStyle = '#fff3e0'; k.fillRect(0, 0, w, h);
    g.shadowColor = '#15131c55'; g.shadowOffsetX = m * .8; g.shadowOffsetY = m * .4; // mesma sombra das peças do cenário
    for (let a = 0; a < 12; a++) g.drawImage(s, Math.cos(a * Math.PI / 6) * m * .8, Math.min(0, Math.sin(a * Math.PI / 6) * m * .8));
    g.shadowColor = 'transparent'; g.drawImage(im, m, m, w - 2 * m, h - m);
  };
  im.onerror = () => setTimeout(() => im.src = `/static/herois/${h}-foto.webp?${Date.now()}`, 1500); // rede falhou: tenta de novo
  im.src = `/static/herois/${h}-foto.webp`; return c;
}
const busto = v => { const d = document.createElement('div'); d.className = 'avatar'; d.append(retrato(v.heroi)); return d; };

/* ---------- auditório: poltronas em degraus. Cada herói ocupa uma, e as vazias continuam à vista ---------- */
const LARG = .9, FUNDURA = .56; // distância entre poltronas e entre fileiras, em tamanhos de herói
// Grade com o maior herói em que cabem n lugares.
function grade(n, z, teto, filas = 10) {
  let t = 0, fil = 1;
  for (let f = 1; f <= filas; f++) { const c = Math.ceil(n / f), s = Math.min(z.w / (LARG * (c - 1) + 1.14 + (f > 1 ? LARG / 2 : 0)), z.h / (1.08 + FUNDURA * (f - 1)), teto); if (s > t * 1.04) { t = s; fil = f; } }
  const col = Math.ceil(n / fil), w = t * (LARG * (col - 1) + 1 + (fil > 1 ? LARG / 2 : 0));
  return {t, fil, col, w, x: z.lado === 0 ? z.x : z.lado === 1 ? z.x + z.w - w : z.x + (z.w - w) / 2, y: z.y + z.h - 1.06 * t};
}
// Lugares da melhor poltrona para a pior: da fileira da frente para trás e do meio para as pontas.
function vagas(g) {
  const meio = Math.floor((g.col - 1) / 2), ks = Array.from({length:g.col}, (_, i) => meio + (i % 2 ? 1 : -1) * Math.ceil(i / 2)), vs = [];
  for (let f = 0; f < g.fil; f++) for (const k of ks) vs.push({x: g.x + (f % 2 ? LARG / 2 : 0) * g.t + k * LARG * g.t, y: g.y - f * FUNDURA * g.t, t: g.t, z: 11 + (g.fil - 1 - f) * 4});
  return vs;
}
// Encosto atrás do herói; braços, assento e degrau na frente dele. Só redesenha quando a grade muda.
function montarPoltronas(dono, setor, g) {
  const jeito = [g.t, g.fil, g.col, g.x, g.y].map(v => Math.round(v * 10)).join(); dono.poltronas ??= {};
  if (dono.poltronas[setor] === jeito) return; dono.poltronas[setor] = jeito;
  dono.querySelectorAll(`.assentos.${setor}`).forEach(v => v.remove());
  const total = g.w / g.t * 100 + 12, cada = (f, des) => Array.from({length:g.col}, (_, k) => des((f % 2 ? LARG * 50 : 0) + k * LARG * 100)).join('');
  const bloco = (f, parte, h) => `<svg class="assentos ${setor}" viewBox="-6 0 ${total} 160" style="width:${total * g.t / 100}px;transform:translate(${g.x - .06 * g.t}px,${g.y - f * FUNDURA * g.t}px);z-index:${10 + (g.fil - 1 - f) * 4 + parte}">${h}</svg>`;
  let h = '';
  for (let f = 0; f < g.fil; f++) {
    h += bloco(f, 0, cada(f, x => `<rect class="p-costas" x="${x + 9}" y="32" width="82" height="72" rx="20"/><rect class="p-forro" x="${x + 18}" y="41" width="64" height="60" rx="13"/>`));
    h += bloco(f, 2, (f ? `<rect class="p-degrau" x="-4" y="103" width="${total - 4}" height="54"/>` : '') + cada(f, x => `<rect class="p-costas" x="${x + 13}" y="92" width="74" height="12" rx="6"/>`)
      + cada(f, x => `<rect class="p-braco" x="${x}" y="66" width="11" height="39" rx="5"/>`) + `<rect class="p-braco" x="${(f % 2 ? LARG * 50 : 0) + g.col * LARG * 100}" y="66" width="11" height="39" rx="5"/>`);
  }
  dono.insertAdjacentHTML('beforeend', h);
}
// Dois ou mais setores do mesmo tamanho. A grade só cresce durante a pergunta, e quem sentou não troca de poltrona.
function sentarSetores(dono, grupos, zonas, teto, total, usar) {
  const maior = Math.max(...grupos.map(g => g.length)), cheio = [.7, 1].map(p => Math.ceil(total * p)).find(c => c >= maior) || maior;
  if (dono.vez !== e.rodada && !(e.fase === 'resultado' && dono.vez === e.rodada - 1)) dono.cabem = 0; dono.vez = e.rodada;
  const antes = dono.cabem, parados = [];
  dono.cabem = Math.max(dono.cabem || 0, cheio, 3);
  grupos.forEach((els, i) => {
    const g = grade(dono.cabem, zonas[i], teto), vs = vagas(g), donos = new Map(); montarPoltronas(dono, 's' + i, g);
    for (const el of els) if (el.setor === i && el.vaga < vs.length && !donos.has(el.vaga)) { donos.set(el.vaga, el); if (antes && antes !== dono.cabem) { el.style.transition = 'none'; parados.push(el); } } // a grade cresceu: quem já sentou muda junto com a poltrona
      else el.vaga = null;
    let livre = 0; for (const el of els) if (el.vaga == null) { while (donos.has(livre)) livre++; el.vaga = livre; el.setor = i; donos.set(livre, el); }
    els.forEach(el => usar(el, vs[el.vaga]));
  });
  if (parados.length) { void dono.offsetWidth; parados.forEach(el => el.style.transition = ''); }
}

/* ---------- tela dividida: quem não escolheu espera embaixo; escolheu, anda para o seu lado ---------- */
const racha = (selo, texto, ajuda) => `<div class="dividida"><section class="manchete"><span class="selo">${selo}</span><h1>${texto}</h1></section>
  <section id="racha">${e.opcoes.map((o, i) => `<div class="metade m${i}"><h2 style="${caber(o, 4.4, 28, .6)}">${o}</h2><b id="lado${i}">0</b></div>`).join('')}<div id="relogio-grande"></div><p class="espera">${ajuda}</p></section></div>`;
function atualizarRacha() {
  const r = $('#racha'); if (!r || !e.votantes) return;
  const heroisEmCena = r.lugares ??= new Map(), novos = [], L = r.clientWidth, A = r.clientHeight, rem = parseFloat(getComputedStyle(document.documentElement).fontSize);
  const base = 12 * rem, faixa = A * .26, topo = 7.6 * rem;
  for (const [h, el] of heroisEmCena) if (!e.votantes.some(v => v.heroi === h)) { el.remove(); heroisEmCena.delete(h); }
  for (const v of e.votantes) if (!heroisEmCena.has(v.heroi)) {
    const el = document.createElement('span'); el.append(busto(v)); el.title = v.nome; r.append(el); heroisEmCena.set(v.heroi, el); novos.push(el);
  }
  const por = (el, c, lado) => {
    if (el.dataset.lado !== undefined && el.dataset.lado !== String(lado)) { el.classList.remove('anda'); void el.offsetWidth; el.classList.add('anda'); }
    el.dataset.lado = lado; el.style.width = base + 'px'; el.style.zIndex = c.z; el.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.t / base})`;
  };
  novos.forEach(el => el.style.transition = 'none');
  const de = l => e.votantes.filter(v => (v.lado ?? null) === l), m = 1.2 * rem, alto = A - faixa - topo - 1 * rem;
  const els = l => de(l).map(v => heroisEmCena.get(v.heroi));
  sentarSetores(r, [els(0), els(1)], [0, 1].map(i => ({x: i * L / 2 + m, y: topo, w: L / 2 - 2 * m, h: alto})), base, e.votantes.length, (el, c) => por(el, c, el.setor));
  const g = grade(heroisEmCena.size, {x: m, y: A - faixa + 3.2 * rem, w: L - 2 * m, h: faixa - 3.6 * rem}, base), vs = vagas(g); montarPoltronas(r, 'geral', g);
  [...heroisEmCena].forEach(([h, el], i) => { if (e.votantes.find(v => v.heroi === h).lado == null) { el.vaga = el.setor = null; por(el, vs[i], 'espera'); } });
  if (novos.length) { void r.offsetWidth; novos.forEach(el => el.style.transition = ''); }
  for (const i of [0, 1]) $('#lado' + i).textContent = de(i).length;
}
addEventListener('resize', atualizarRacha);

/* ---------- a turma em cena: um lugar por herói, em todas as telas. A tela diz onde, com data-turma ---------- */
const turma = document.createElement('section'), emCenaTurma = new Map();
turma.id = 'turma'; turma.setAttribute('aria-hidden', 'true');
let filaVotos = 0, balaoEm = 0, completo = null;
const MICROFONE = '<svg class="mic" viewBox="0 0 40 60"><path d="M15 28h10l-2 30h-6z" fill="#2b2b33" stroke="#111" stroke-width="2.5"/><rect x="9" y="2" width="22" height="27" rx="11" fill="#d7dbe2" stroke="#111" stroke-width="2.5"/><path d="M10 12h20M10 19h20" stroke="#111" stroke-width="1.6"/><rect x="11" y="27" width="18" height="6" fill="#d2301a" stroke="#111" stroke-width="2"/></svg>';
function atualizarTurma() {
  const zona = $('#app [data-turma]'), fora = new Set((programa.foraDaTurma?.(e) || []));
  const todos = e.turma || [], gente = todos.filter(v => !fora.has(v.heroi));
  for (const [h, el] of emCenaTurma) if (!gente.some(v => v.heroi === h)) { el.remove(); emCenaTurma.delete(h); }
  turma.hidden = !zona || !gente.length;
  if (e.votantes && $('#confirmados')) {
    const n = e.votantes.filter(v => v.votou).length;
    $('#confirmados').innerHTML = `<b>${n}</b> de ${e.votantes.length} ${programa.responderam}`;
    $('#medidor').style.width = `${e.votantes.length ? n / e.votantes.length * 100 : 0}%`;
  }
  if (turma.hidden) return;
  const novos = [];
  for (const v of gente) {
    let el = emCenaTurma.get(v.heroi);
    if (!el) { el = document.createElement('span'); el.innerHTML = `<b>${MICROFONE}</b>`; el.firstChild.prepend(busto(v)); turma.append(el); emCenaTurma.set(v.heroi, el); novos.push(el); el.style.transition = 'none'; el.classList.toggle('com-mic', !!v.votou); }
    const b = el.firstChild, tinha = el.classList.contains('com-mic');
    if (v.votou && !tinha) { // votos juntos entram em fila, para cada um ser visto
      el.classList.add('com-mic'); const espera = Math.min(filaVotos++ * 120, 2400);
      setTimeout(() => { filaVotos = Math.max(0, filaVotos - 1); b.className = 'volta' + v.heroi % 4; if (Math.random() < .35) falar(v.heroi, 'votou'); }, espera);
      b.onanimationend = ev => { if (ev.target === b) b.className = ''; };
    } else if (!v.votou && tinha) { el.classList.remove('com-mic'); b.className = ''; }
  }
  arrumarTurma();
  if (novos.length) { void turma.offsetWidth; novos.forEach(el => el.style.transition = ''); }
  const agora = !!e.votantes?.length && e.votantes.every(v => v.votou);
  if (agora && completo !== e.rodada) { completo = e.rodada; setTimeout(ola, 900); }
}
// A turma senta no auditório, do meio para as pontas, com o maior rosto que couber.
function arrumarTurma() {
  const zona = $('#app [data-turma]'); if (!zona || !emCenaTurma.size || turma.hidden) return;
  const m = $('#app').getBoundingClientRect(), z = zona.getBoundingClientRect(), rem = parseFloat(getComputedStyle(document.documentElement).fontSize), base = 15 * rem;
  const g = grade(emCenaTurma.size, {x: z.left - m.left, y: z.top - m.top, w: z.width, h: z.height}, (+zona.dataset.turma || 15) * rem, emCenaTurma.size > 36 ? 8 : 6), vs = vagas(g); montarPoltronas(turma, 'geral', g);
  [...emCenaTurma.values()].forEach((el, i) => { const c = vs[i]; el.style.width = base + 'px'; el.style.zIndex = c.z; el.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.t / base})`; el.style.setProperty('--i', i % g.col); });
}
addEventListener('resize', () => { turma.querySelector('.balao')?.remove(); arrumarTurma(); });
function ola() { if (turma.hidden) return; turma.classList.remove('ola'); void turma.offsetWidth; turma.classList.add('ola'); setTimeout(() => turma.classList.remove('ola'), 2500); }
// Balões: falas que servem a qualquer herói e nunca sugerem o que ele respondeu.
function falar(h, tipo) {
  const el = emCenaTurma.get(h); if (!el || el.style.zIndex !== '11' || turma.hidden || !programa.baloes || document.hidden) return; // só a fileira do fundo fala: o balão não tapa ninguém
  const falas = programa.baloes[tipo], antigo = turma.querySelector('.balao'); if (antigo && tipo === 'votou') return;
  antigo?.remove();
  const m = $('#app').getBoundingClientRect(), r = el.getBoundingClientRect(), b = document.createElement('p');
  b.className = 'balao'; b.textContent = falas[Math.floor(Math.random() * falas.length)]; turma.append(b);
  const meio = r.left - m.left + r.width / 2, esq = $('#app [data-turma]').getBoundingClientRect().left - m.left, x = Math.max(esq + 8, Math.min(m.width - b.offsetWidth - 8, meio - b.offsetWidth / 2)), y = r.top - m.top - b.offsetHeight - r.height * .06;
  if (y < 0) return b.remove();
  b.style.left = x + 'px'; b.style.top = y + 'px'; b.style.setProperty('--ponta', meio - x + 'px'); balaoEm = performance.now();
  // Balão que cairia sobre um painel de texto não aparece.
  const z = {left:m.left + x, top:m.top + y, right:m.left + x + b.offsetWidth, bottom:m.top + y + b.offsetHeight}, bate = [...document.querySelectorAll('.reporter,.ceu aside,.link,.ficha,.noticia,.manchete,.quadros,.perfis,.recado,.parcial ol,.parcial ul,.linha-titulo,.calculo>*,.chamada>:not([data-turma])')].some(q => { const c = q.getBoundingClientRect(); return c.width && z.left < c.right && z.right > c.left && z.top < c.bottom && z.bottom > c.top; });
  if (bate) b.remove();
  setTimeout(() => b.remove(), 3600);
}
let telaBalao = '';
setInterval(() => {
  const tela = e ? e.fase + e.rodada : ''; // trocou de tela: espera a turma chegar ao lugar novo antes de falar
  if (tela !== telaBalao) { telaBalao = tela; turma.querySelector('.balao')?.remove(); balaoEm = performance.now() - 4000; return; }
  if (!programa.turma || !e || turma.hidden || calmo.matches || performance.now() - balaoEm < 6000 || programa.semBalao?.(e)) return;
  const ids = [...emCenaTurma.keys()]; falar(ids[Math.floor(Math.random() * ids.length)], e.fase.endsWith('_r') ? 'resultado' : 'espera');
}, 1500);

/* ---------- letreiro ---------- */
let emCena = [], filaFita = [], posFita = 0, quadroAnterior = 0, larguraFita = 0;
function lembrarElenco(ids) { emCena = ids; }
// Baralho: tudo passa uma vez, em ordem sorteada, antes de qualquer manchete voltar.
const manchetes = [...new Set([...GIRO, ...(programa.notas || [])])], ultimaFala = new Map(); let nota = 0;
function proximaNota() {
  nota++;
  if (nota % 3 === 0) { // a cada duas manchetes, uma fala de herói; o mesmo herói só volta 30 notas depois
    const livres = emCena.filter(h => nota - (ultimaFala.get(h) ?? -99) > 30), id = livres[Math.floor(Math.random() * livres.length)];
    if (id != null) { ultimaFala.set(id, nota); return `<span class="nota"><b>${herois[id].nome}</b> “${herois[id].frase}”</span>`; }
  }
  if (!filaFita.length) { const ultima = proximaNota.ultima; filaFita = embaralhar(manchetes); if (filaFita[0] === ultima) filaFita.push(filaFita.shift()); }
  return `<span class="nota">${proximaNota.ultima = filaFita.shift()}</span>`;
}
function embaralhar(l) { l = [...l]; for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(Math.random() * (i + 1)); [l[i], l[k]] = [l[k], l[i]]; } return l; }
function rodarFita(t) {
  requestAnimationFrame(rodarFita);
  if (e?.fase !== 'lobby') return; // fora do lobby ele sai: não disputa com a manchete nem com a lição
  const fita = $('#fita'), dt = Math.min(t - quadroAnterior, 100);
  if (calmo.matches) { // sem movimento: uma frase por vez
    if (t - quadroAnterior > 6000 || !fita.firstChild) { quadroAnterior = t; fita.style.transform = ''; fita.innerHTML = proximaNota(); }
    return;
  }
  quadroAnterior = t;
  const visor = fita.parentElement.clientWidth;
  posFita -= dt * visor / 11000; // cada frase leva 11 s para atravessar
  for (let n = 0; larguraFita + posFita < visor + 50 && n < 12; n++) {
    fita.insertAdjacentHTML('beforeend', proximaNota()); larguraFita += fita.lastElementChild.offsetWidth;
  }
  const l = fita.firstElementChild.offsetWidth;
  if (-posFita > l) { fita.firstElementChild.remove(); posFita += l; larguraFita -= l; }
  fita.style.transform = `translateX(${posFita}px)`;
}
elenco.then(() => requestAnimationFrame(rodarFita));
addEventListener('resize', () => { $('#fita').innerHTML = ''; larguraFita = posFita = 0; });

