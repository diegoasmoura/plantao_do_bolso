// O palco do Plantão: um auditório. Cada herói tem a sua poltrona de espera e, ao responder, corre para uma do setor que escolheu.
// Eles vivem em #gente, fora da cena, e só se movem por transform: trocar de tela nunca os redesenha.
const FALAS = BALOES.espera.filter(t => !t.includes('Nestor')); // ele é do outro programa
const palco = $('#gente'), emPalco = new Map(); // herói -> elemento
let passoPalco = null, agendados = [], revelado = false, falaEm = 0;
const depois = (f, ms) => agendados.push(setTimeout(f, calmo.matches ? 0 : ms));

const umRem = () => parseFloat(getComputedStyle(document.documentElement).fontSize);
function zonaDe(el, folga = 0) { const a = palco.getBoundingClientRect(), b = el.getBoundingClientRect(); return {x: b.left - a.left + folga, y: b.top - a.top, w: b.width - 2 * folga, h: b.height}; }
function por(el, c) { el.style.zIndex = c.z; el.style.transform = `translate(${c.x}px,${c.y}px) scale(${c.t / (12 * umRem())})`; }
const andar = el => { el.classList.remove('anda', 'festa'); if (document.hidden) return; void el.offsetWidth; el.classList.add('anda'); };

function atualizarPalco(nova) {
  const arq = $('#app .arquib'), passo = e.fase + e.rodada;
  palco.hidden = !arq;
  if (passo !== passoPalco) {
    const continua = e.fase === 'resultado' && passoPalco === 'pergunta' + (e.rodada - 1); passoPalco = passo; revelado = false;
    agendados.forEach(clearTimeout); agendados = []; palco.querySelectorAll('.balao').forEach(v => v.remove()); falaEm = performance.now() - 3000;
    for (const el of emPalco.values()) { el.classList.remove('festa'); if (!continua) { el.classList.remove('com-mic'); el.lado = null; } }
  }
  if (!arq) return;
  const turma = e.turma || [];
  for (const [h, el] of emPalco) if (!turma.some(v => v.heroi === h)) { el.remove(); emPalco.delete(h); }
  const novos = [];
  for (const v of turma) if (!emPalco.has(v.heroi)) {
    const el = document.createElement('div'); el.className = 'h'; el.innerHTML = '<div class="avatar"></div>' + MICROFONE; el.firstChild.append(retrato(v.heroi)); el.lado = null; el.style.transition = 'none'; el.style.setProperty('--i', emPalco.size % 20);
    palco.append(el); emPalco.set(v.heroi, el); novos.push(el);
  }
  for (const v of turma) {
    const el = emPalco.get(v.heroi), l = e.opcoes ? v.lado ?? null : null; if (e.votantes) el.classList.toggle('com-mic', !!v.votou);
    if (l !== el.lado) { if (!novos.includes(el)) andar(el); el.lado = l; }
  }
  arrumarPalco();
  if (novos.length) { void palco.offsetWidth; novos.forEach(el => el.style.transition = ''); }
  contarPalco();
  if (e.fase === 'resultado' && !revelado) { revelado = true; revelar(); }
  if (nova && e.fase === 'fim') depois(festejar, 2600);
}
function arrumarPalco() {
  const arq = $('#app .arquib'); if (!arq || palco.hidden || !emPalco.size) return;
  const r = umRem(), els = [...emPalco.values()];
  // A poltrona de espera é sempre a mesma: vazia, mostra quem já foi responder.
  const g = grade(els.length, zonaDe(arq, 9.4 * r), 7.6 * r), vs = vagas(g); montarPoltronas(palco, 'geral', g);
  els.forEach((el, i) => { if (el.lado == null) { el.setor = el.vaga = null; por(el, vs[i]); } });
  const zonas = e.opcoes ? [...document.querySelectorAll('#app .lugar')].map((l, i, todos) => { const z = zonaDe(l, .5 * r); if (todos.length === 2 && innerWidth > innerHeight) { z.lado = i; z.w -= 5 * r; if (i) z.x += 5 * r; } return z; }) /* o vão do meio é da peça que conta a história */ : [];
  if (zonas.length) sentarSetores(palco, zonas.map((_, i) => els.filter(x => x.lado === i)), zonas, 12 * r, els.length, por);
  else { palco.querySelectorAll('.assentos:not(.geral)').forEach(v => v.remove()); palco.poltronas = {geral: palco.poltronas.geral}; }
}
// Cada um fica onde escolheu: a plataforma certa ganha o selo, e quem está nela comemora.
function revelar() {
  if (e.certa == null) return;
  document.querySelectorAll('#app .ilha')[e.certa].classList.add('certa');
  depois(festejar, 900);
}
function festejar() { if (document.hidden) return; for (const el of emPalco.values()) if (e.fase === 'fim' || el.lado === e.certa) { el.classList.remove('anda'); el.classList.add('festa'); } }
function contarPalco() {
  const nums = document.querySelectorAll('#app .num'), v = e.votantes;
  if (v) {
    const ok = v.filter(x => x.votou).length; if ($('#conta')) $('#conta').innerHTML = `<b>${ok} de ${v.length}</b> ${v.length === 1 ? 'confirmou' : 'confirmaram'}`;
    nums.forEach((x, i) => x.textContent = v.filter(p => p.lado === i).length);
  } else if (e.fase === 'resultado') nums.forEach((x, i) => x.textContent = e.resultado.pct ? e.resultado.pct[i] + '%' : '');
}
addEventListener('resize', () => { if (!e || e.fase === 'lobby') return; palco.querySelector('.balao')?.remove();
  for (const el of emPalco.values()) el.style.transition = 'none'; arrumarPalco();
  void palco.offsetWidth; for (const el of emPalco.values()) el.style.transition = ''; });
// Balões de fala, só quando não há plataformas: ali em cima da arquibancada há espaço para eles.
setInterval(() => {
  if (!e || palco.hidden || !$('#app .cheio') || !emPalco.size || document.hidden || calmo.matches || performance.now() - falaEm < 5000) return;
  palco.querySelector('.balao')?.remove(); falaEm = performance.now();
  const els = [...emPalco.values()].filter(x => x.style.zIndex === '11'), el = els[Math.floor(Math.random() * els.length)]; if (!el) return; const a = palco.getBoundingClientRect(), b = el.getBoundingClientRect(), p = document.createElement('p');
  p.className = 'balao'; p.textContent = FALAS[Math.floor(Math.random() * FALAS.length)]; palco.append(p);
  const meio = b.left - a.left + b.width / 2, x = Math.max(8, Math.min(a.width - p.offsetWidth - 8, meio - p.offsetWidth / 2));
  p.style.left = x + 'px'; p.style.top = b.top - a.top - p.offsetHeight - 6 + 'px'; p.style.setProperty('--ponta', meio - x + 'px'); setTimeout(() => p.remove(), 3600);
}, 1200);
// Telão em outra aba: ninguém fica parado no meio do caminho.
palco.addEventListener('animationend', ev => { if (ev.target.matches('.avatar')) ev.target.parentElement.classList.remove('anda', 'festa'); });
document.addEventListener('visibilitychange', () => {
  for (const el of emPalco.values()) { el.classList.remove('anda', 'festa'); el.style.transition = 'none'; }
  void palco.offsetWidth; if (!document.hidden) for (const el of emPalco.values()) el.style.transition = '';
});
