// Letras e traços à mão da versão C (telão e celular).
/* ---------- Traço: tudo na tela sai deste pincel ---------- */
const TINTA = '#1d1b20', PAPEL = '#fcfcfa', VERDE = '#12603a', RUBRO = '#a81e25';
const C = {vermelho:'#e8474a', azul:'#4a7fdc', verde:'#35a56b', amarelo:'#f5bd35', roxo:'#8a5bd0', laranja:'#f08a35', turquesa:'#2fb0a6', rosa:'#f26f9f',
  ceu:'#d9ecfa', menta:'#d3f0e0', blush:'#ffdbe6', lilas:'#e5dffa', pessego:'#ffe3cc', lapis:'#858b99', cinza:'#c9ccd4'};
const sorte = s => () => { s |= 0; s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const semente = t => [...String(t)].reduce((a, c) => Math.imul(a, 31) + c.codePointAt(0) | 0, 7);
const f1 = n => Math.round(n * 10) / 10;

const medidor = document.createElementNS('http://www.w3.org/2000/svg', 'path');
// Caminho SVG -> traços de pontos, cortados nos cantos vivos (para o canto ficar cheio).
function pontos(d, passo) {
  const saida = [];
  for (const sub of d.match(/M[^M]*/g)) {
    medidor.setAttribute('d', sub);
    const L = medidor.getTotalLength(), n = Math.max(2, Math.ceil(L / passo));
    let atual = [];
    for (let i = 0; i <= n; i++) {
      const p = medidor.getPointAtLength(L * i / n), k = atual.length;
      if (k > 1) {
        const a = atual[k - 2], b = atual[k - 1], t = Math.abs(Math.atan2(p.y - b[1], p.x - b[0]) - Math.atan2(b[1] - a[1], b[0] - a[0]));
        if (Math.min(t, 2 * Math.PI - t) > .6) { saida.push(atual); atual = [b]; }
      }
      atual.push([p.x, p.y]);
    }
    saida.push(atual);
  }
  return saida;
}
// Ruído suave em uma dimensão.
function onda(r, cada) { const v = []; return i => { const x = i / cada, k = Math.floor(x), t = x - k, s = t * t * (3 - 2 * t); while (v.length < k + 2) v.push(r() * 2 - 1); return v[k] * (1 - s) + v[k + 1] * s; }; }
// Um traço de pincel: polígono de largura irregular.
function pincel(ps, w, r, tremor = 0, cada = 5) {
  const a = onda(r, cada), b = onda(r, cada), jx = onda(r, cada * 1.6), jy = onda(r, cada * 1.6), n = ps.length - 1, e = [], d = [];
  ps.forEach(([x, y], i) => {
    const p = ps[Math.max(0, i - 1)], q = ps[Math.min(n, i + 1)], c = Math.hypot(q[0] - p[0], q[1] - p[1]) || 1, ux = (q[0] - p[0]) / c, uy = (q[1] - p[1]) / c;
    const fim = i === 0 ? -1 : i === n ? 1 : 0, g = fim ? .62 : 1;
    x += jx(i) * tremor + ux * fim * w * .3; y += jy(i) * tremor + uy * fim * w * .3;
    const l = w / 2 * g * (1 + a(i) * .3), m = w / 2 * g * (1 + b(i) * .3);
    e.push(f1(x - uy * l) + ' ' + f1(y + ux * l)); d.unshift(f1(x + uy * m) + ' ' + f1(y - ux * m));
  });
  return 'M' + e.concat(d).join('L') + 'Z';
}
const tinta = (d, w = 4, {cor = TINTA, s = 1, tremor = w * .35, passo = 9, duplo = false, extra = ''} = {}) => {
  const r = sorte(s + semente(d)), ps = pontos(d, passo);
  const um = (w, t) => ps.map(p => pincel(p, w, r, t)).join('');
  return `<path d="${um(w, tremor)}${duplo ? um(w * .5, tremor * 2.6) : ''}" fill="${cor}" ${extra}/>`;
};
const mancha = (d, cor, dx = 5, dy = 4, extra = '') => `<path d="${d}" fill="${cor}" transform="translate(${dx} ${dy})" ${extra}/>`;
// Retângulo riscado à mão, com as pontas passando um pouquinho.
function caixa(x, y, w, h, s = 1, t = 3) {
  const r = sorte(s * 97 + 5), j = () => f1((r() - .5) * 2 * t), X = x + w, Y = y + h;
  const a = [x + j(), y + j()], b = [X + j(), y + j()], c = [X + j(), Y + j()], d = [x + j(), Y + j()], q = (p, o) => `Q${f1((p[0] + o[0]) / 2 + j())} ${f1((p[1] + o[1]) / 2 + j())} ${o}`;
  return `M${a}${q(a, b)}${q(b, c)}${q(c, d)}${q(d, a)}Z`;
}
const elipse = (x, y, a, b = a) => `M${x - a * .2} ${y - b}C${x - a * 1.2} ${y - b * .95} ${x - a * 1.2} ${y + b} ${x} ${y + b}C${x + a * 1.3} ${y + b} ${x + a * 1.25} ${y - b * 1.02} ${x - a * .1} ${y - b * .98}`;
// Marca-texto: duas passadas de ponta chata.
function marcador(x, y, w, h, cor, s = 1) {
  const r = sorte(s), j = k => f1((r() - .5) * k);
  return `<path fill="${cor}" d="M${x + j(8)} ${y + j(5)}L${x + w + j(14)} ${y - 3 + j(5)}L${x + w + 5 + j(8)} ${y + h * .55}L${x + w - 8 + j(12)} ${y + h + j(5)}L${x + 6 + j(8)} ${y + h + 3 + j(4)}L${x - 5} ${y + h * .5}Z"/>`;
}
// Hachura de lápis de cor dentro de um retângulo.
function hachura(x, y, w, h, cor, s = 1, vao = 13, lw = 5) {
  const r = sorte(s); let d = '';
  for (let t = vao * .6; t < w + h; t += vao * (.85 + r() * .3)) {
    const x1 = x + Math.max(0, t - h), y1 = y + Math.min(h, t), x2 = x + Math.min(w, t), y2 = y + Math.max(0, t - w);
    d += `M${f1(x1 + r() * 3)} ${f1(y1 - r() * 3)}L${f1(x2 - r() * 3)} ${f1(y2 + r() * 3)}`;
  }
  return `<path d="${d}" stroke="${cor}" stroke-width="${lw}" stroke-linecap="round" fill="none"/>`;
}
const seta = (d, ponta, w = 4, cor = TINTA) => tinta(d + ponta, w, {cor, tremor: 1.2});

/* ---------- Letra de forma própria: [largura, traços], altura 100 ---------- */
const P_ = 'M7 1L7 100M3 4C44 -7 61 13 55 34C50 52 28 57 8 56', O_ = 'M40 1C10 1 3 30 4 53C6 84 20 100 38 99C62 98 71 74 70 47C69 18 56 -3 32 3', S_ = 'M53 15C40 -7 8 -3 7 24C7 47 51 45 52 73C52 103 14 106 2 83';
const LETRAS = {
  A:[70,'M2 100L33 1L68 100M13 67L58 64'], B:[60,'M7 1L6 99M3 4C42 -6 60 12 51 32C46 43 30 47 9 48C50 43 68 61 59 81C52 98 28 102 4 98'],
  C:[66,'M63 17C48 -7 14 -3 5 40C-2 84 24 108 64 83'], D:[68,'M8 1L7 99M3 4C50 -2 68 24 65 54C62 86 36 101 4 98'],
  E:[55,'M53 3L7 4L6 97L55 95M8 50L46 47'], F:[53,'M53 3L7 4L6 101M8 51L45 48'], G:[72,'M64 16C46 -8 12 -2 5 42C-1 87 26 105 48 97C61 92 67 80 67 56L39 58'],
  H:[67,'M7 0L6 100M61 -1L60 101M7 51L60 48'], I:[15,'M8 0L7 100'], J:[50,'M44 0L45 70C43 105 10 108 2 76'], K:[63,'M7 0L7 100M57 1L9 56M23 42L62 100'],
  L:[53,'M7 0L6 97L53 94'], M:[84,'M4 101L14 2L42 69L70 1L80 100'], N:[69,'M7 101L8 2L62 98L62 -1'], O:[74,O_], P:[60,P_], Q:[78,O_+'M45 72L75 106'], R:[64,P_+'M25 56L62 101'],
  S:[57,S_], T:[64,'M1 5L63 2M33 4L31 101'], U:[67,'M6 0C5 40 2 99 34 99C65 99 62 40 61 -1'], V:[67,'M2 0L34 99L66 -1'], W:[96,'M2 0L25 99L48 28L71 99L94 -1'],
  X:[63,'M4 0L60 100M59 -1L2 101'], Y:[63,'M2 0L31 49L61 -1M31 49L30 101'], Z:[60,'M4 4L55 3L3 97L59 94'],
  0:[60,'M33 1C8 1 3 28 4 52C5 82 14 100 30 99C50 98 57 76 56 48C55 18 46 -2 26 3'], 1:[36,'M4 23L23 1L23 101'], 2:[60,'M5 25C8 -9 53 -7 52 26C51 50 20 72 4 97L59 94'],
  3:[58,'M6 12C20 -7 53 -3 50 24C48 42 33 47 20 47C41 45 58 56 55 75C51 105 14 106 2 84'], 4:[62,'M42 101L43 1L3 69L60 66'], 5:[59,'M52 3L12 4L8 46C28 33 58 41 55 70C53 103 14 106 2 84'],
  6:[60,'M47 3C20 14 4 44 5 72C7 107 54 107 56 72C56 41 14 41 7 67'], 7:[58,'M3 4L56 3L22 101'], 8:[60,'M31 47C4 40 4 1 31 1C58 1 55 38 31 47C-3 56 -3 99 30 99C64 99 61 56 29 46'], 9:[59,'M53 30C46 61 6 59 6 28C8 -9 55 -11 54 30C54 60 44 84 26 101'],
  '.':[14,'M6 93L8 99'], ',':[16,'M9 90L3 114'], ':':[14,'M7 34L8 40M7 88L8 94'], ';':[16,'M8 34L9 40M9 90L3 112'], '!':[16,'M8 0L8 68M8 93L9 99'], '?':[52,'M4 20C10 -9 52 -5 49 25C46 46 26 44 25 70M25 93L26 99'],
  '-':[40,'M4 54L36 52'], '–':[56,'M4 54L52 52'], '+':[56,'M4 54L52 52M28 28L28 79'], '%':[84,'M74 1L12 100M21 4C4 4 3 40 19 40C36 40 37 4 18 4M65 58C49 58 48 96 64 96C82 96 82 58 62 59'],
  '$':[58,S_+'M30 -13L28 113'], '/':[46,'M42 -2L4 108'], '(':[26,'M22 -6C-2 24 -1 82 23 110'], ')':[26,'M4 -6C28 24 27 82 3 110'], "'":[14,'M8 0L6 24'], '"':[30,'M8 0L6 24M23 0L21 24'], '·':[18,'M8 52L10 56'],
  '&':[72,'M68 100L18 28C10 -6 52 -8 46 20C42 42 4 48 5 76C8 108 54 104 64 54'], 'º':[44,'M22 0C1 0 1 46 21 46C45 46 45 0 18 1'],
  a:[53,'M45 46C30 28 6 40 5 68C4 100 34 108 45 78M46 38L46 88C46 97 49 101 53 98'], b:[52,'M7 0L7 100M7 62C18 34 48 36 47 68C46 104 14 106 7 80'], c:[46,'M42 46C26 28 5 42 5 69C5 102 30 106 44 88'], d:[52,'M45 62C32 34 5 40 5 70C5 104 36 106 45 78M46 0L46 100'],
  e:[50,'M7 68L45 64C44 32 10 32 6 62C2 98 30 108 46 88'], f:[35,'M36 6C20 -4 15 8 15 24L15 100M2 42L33 40'], g:[52,'M45 46C30 28 6 40 5 66C4 96 34 102 45 74M46 38L46 106C46 132 18 134 7 120'], h:[50,'M7 0L7 100M7 62C18 34 44 34 44 60L44 100'],
  i:[13,'M7 38L7 100M7 13L8 18'], 'ı':[13,'M7 38L7 100'], j:[24,'M18 38L18 108C18 128 6 130 0 122M18 13L19 18'], k:[45,'M7 0L7 100M40 38L9 72M20 62L44 100'], l:[15,'M7 0L7 90C7 98 10 101 14 99'],
  m:[78,'M7 38L7 100M7 60C16 34 40 34 40 58L40 100M40 60C50 34 72 34 72 58L72 100'], n:[50,'M7 38L7 100M7 62C18 34 44 34 44 60L44 100'], o:[52,'M28 36C6 36 4 66 6 78C10 106 44 106 47 72C48 46 40 34 24 37'], p:[52,'M7 38L7 130M7 62C18 34 48 36 47 68C46 104 14 106 7 80'],
  q:[52,'M45 46C30 28 6 40 5 68C4 100 34 106 45 78M46 38L46 130'], r:[35,'M7 38L7 100M7 64C12 42 24 34 36 40'], s:[42,'M38 46C28 30 6 36 7 52C8 68 38 66 38 84C36 106 10 104 3 90'], t:[35,'M15 12L15 82C15 100 26 102 35 94M2 40L33 38'],
  u:[50,'M6 38L6 76C7 106 36 104 43 78M44 38L44 100'], v:[46,'M3 38L23 99L44 38'], w:[70,'M3 38L18 99L35 52L52 99L67 38'], x:[44,'M4 38L41 100M41 38L3 100'], y:[46,'M4 38L24 88M44 38L20 122C16 132 8 132 2 126'], z:[44,'M5 40L39 39L4 98L42 96'],
};
const ACENTO = {'́':'M-6 -15L12 -36', '̀':'M8 -15L-10 -36', '̂':'M-17 -14L0 -35L17 -15', '̃':'M-21 -15C-12 -37 4 -10 20 -33', '̈':'M-13 -22L-12 -18M12 -22L13 -18', '̧':'M3 101L-1 113C18 112 14 130 -9 126'};
const JUNTO = {AV:-13,VA:-13,AT:-11,TA:-13,LT:-14,LV:-14,LO:-4,AC:-5,FA:-11,PA:-12,RT:-4,TO:-7,OA:-5,AO:-4,RA:-2,TE:-5,VE:-3,YA:-12,AY:-12,LY:-14,DA:-5,'7.':-14,KO:-6,RO:-3};
const cache = {};
const glifo = ch => cache[ch] ??= (() => {
  if (ch === ' ') return {w: 32, t: []};
  let [base, ...ac] = ch.normalize('NFD'); const baixa = /[a-z]/.test(base); if (base === 'i' && ac.length) base = 'ı'; const g = LETRAS[base]; if (!g) return null;
  const t = pontos(g[1], 8);
  for (const a of ac) if (ACENTO[a]) t.push(...pontos(ACENTO[a], 6).map(p => p.map(([x, y]) => [x + g[0] / 2, y + (baixa && a !== '\u0327' ? 36 : 0)])));
  return {w: g[0], t};
})();
const limpo = (t, min) => (min ? String(t) : String(t).toUpperCase()).replace(/[  ]/g, ' ').replace(/[−‐]/g, '-').replace(/[“”]/g, '"').replace(/[‘’]/g, "'").replace(/…/g, '...');
const ESP = 24; // respiro entre letras
const medir = (t, esp = ESP) => { let x = 0, a = ''; for (const c of t) { x += (glifo(c)?.w ?? 60) + esp + (JUNTO[a + c] || 0); a = c; } return x - esp; };
function tracos(t, r, esp = ESP) { // letras -> lista de traços posicionados, cada uma um tico torta
  const out = []; let x = 0, a = '';
  for (const c of t) {
    const g = glifo(c) || glifo('?'); x += JUNTO[a + c] || 0;
    const k = (r() - .5) * .07, dy = (r() - .5) * 6, m = 1 + (r() - .5) * .05;
    for (const l of g.t) out.push(l.map(([u, v]) => [x + (u + (50 - v) * k) * m, 50 + (v - 50) * m + (u - g.w / 2) * k + dy]));
    x += g.w + esp; a = c;
  }
  return out;
}
function quebrar(t, larg, esp = ESP) { // larg em unidades da letra; equilibra as linhas
  const ps = t.split(/\s+/).filter(Boolean), faz = L => { const l = ['']; for (const p of ps) { const n = l.at(-1) ? l.at(-1) + ' ' + p : p; if (l.at(-1) && medir(n, esp) > L) l.push(p); else l[l.length - 1] = n; } return l; };
  let l = faz(larg); const n = l.length;
  for (let L = larg * .97; L > larg * .45; L *= .97) { const k = faz(L); if (k.length > n || k.some(x => medir(x, esp) > L)) break; l = k; }
  return l;
}
// Texto manuscrito. y é o topo das maiúsculas. Devolve {svg,w,h,linhas}.
function escrever(t, x, y, {cap = 24, peso = 18, esp = ESP, min = false, cor = TINTA, larg = 0, al = 'e', lh = 1.55, linhas, s = 0, cabe = 0, cls = ''} = {}) {
  const u = cap / 100, ls = linhas || (larg ? quebrar(limpo(t, min), larg / u, esp) : [limpo(t, min)]), r = sorte(semente(t) + s);
  const ws = ls.map(l => medir(l, esp) * u), W = Math.max(...ws), k = cabe && W > cabe ? cabe / W : 1; let g = '';
  ls.forEach((l, i) => {
    const w = ws[i] * k, x0 = x - (al === 'c' ? w / 2 : al === 'd' ? w : 0);
    g += `<path transform="translate(${f1(x0)} ${f1(y + i * cap * lh)}) scale(${(u * k).toFixed(4)} ${u.toFixed(4)})" d="${tracos(l, r, esp).map(p => pincel(p, peso, r, 1.6)).join('')}"/>`;
  });
  return {svg: `<g fill="${cor}" role="img" aria-label="${String(t).replace(/"/g, '&quot;')}" class="${cls}">${g}</g>`, w: W * k, h: cap + (ls.length - 1) * cap * lh, linhas: ls.map((l, i) => ({w: ws[i] * k, y: y + i * cap * lh}))};
}
const T = (...a) => escrever(...a).svg;
const svg = (conteudo, cls = 'cena', ex = '') => `<svg class="${cls}" viewBox="0 0 1600 900" width="1600" height="900" ${ex}>${conteudo}</svg>`;

/* ---------- Desenhinhos (100x100): [manchas], contorno ---------- */
const DES = {
  rf:[[['M50 6C62 16 76 18 90 18C92 54 80 82 50 96C20 82 8 54 10 18C26 18 38 16 50 6Z',C.verde]],'M50 5C62 16 76 18 91 17C93 54 80 83 50 97C20 82 7 54 9 18C26 18 38 16 52 4M17 38L83 36M22 58L77 56'],
  acoes:[[['M50 4C70 22 72 50 66 72L34 72C28 50 30 22 50 4Z','#fff'],['M32 48L14 78L34 72ZM68 48L86 78L66 72ZM36 20C42 6 58 6 64 22Z',C.vermelho],['M40 76L50 98L60 76Z',C.amarelo]],'M50 3C71 22 73 50 66 73L34 72C27 50 30 22 51 3M32 49L13 79L34 72M68 48L87 79L66 72M41 77L50 98L60 76M50 32C40 32 40 48 50 48C61 48 61 32 48 33M36 20L65 21'],
  fiis:[[['M18 96L18 14L60 10L60 96Z',C.roxo],['M60 42L88 44L88 96L60 96Z','#e6dcf7']],'M18 97L17 13L61 9L61 97M61 42L88 44L88 97M5 97L96 96M29 28L34 28M45 27L50 27M29 46L34 46M45 45L50 45M29 64L34 64M45 63L50 63M34 96L34 80L46 80L46 96M72 58L77 58M72 75L77 75'],
  dolar:[[['M5 26L95 21L96 74L6 79Z',C.azul],['M50 32C32 32 32 68 50 68C70 68 70 32 48 32Z','#fff']],'M4 26L96 20L97 74L5 80L5 25M50 32C32 32 31 68 50 68C70 68 70 31 47 32M57 42C50 36 42 40 44 46C47 52 57 50 57 56C56 64 45 62 42 58M50 35L50 66M16 38L17 42M83 59L84 63'],
  cripto:[[['M48 8C8 8 4 90 48 92C92 92 92 8 46 8Z',C.laranja]],'M48 7C6 8 4 92 48 93C94 92 92 6 44 8M48 22C22 22 22 78 48 78C76 78 74 22 46 22M39 39L59 39L59 61L39 61L39 38M86 18L96 8M92 34L99 32'],
  parado:[[['M8 72C10 54 88 52 92 72C96 96 6 98 8 72Z',C.cinza]],'M8 72C10 54 88 52 92 72C96 96 6 98 8 72M54 10L84 8L54 42L88 40M18 30L38 29L18 50L41 49'],
  '🚗':[[['M6 70L10 48L26 44L38 24L68 24L80 46L94 50L94 72Z',C.vermelho],['M34 44L42 30L64 30L72 45Z','#fff']],'M5 71L9 48L26 44L38 23L68 23L80 45L95 50L95 72L5 72M27 45L80 46M53 24L53 45M26 62C12 62 12 86 26 86C41 86 41 62 24 62M74 62C60 62 60 86 74 86C90 86 90 62 72 62M84 18C78 10 90 8 86 2M96 22C90 14 100 12 97 6'],
  '🦷':[[['M50 22C30 6 10 16 14 40C17 58 24 66 28 92C40 100 40 66 50 64C60 66 60 100 72 92C76 66 83 58 86 40C90 16 70 6 50 22Z','#e9f4fb']],'M52 23C30 5 9 16 13 40C16 58 24 66 28 92C40 101 39 66 50 64C61 66 60 101 72 92C76 66 84 58 87 40C91 15 70 5 46 25M60 8L50 24L62 32L54 46'],
  '🏆':[[['M26 8L74 8C74 40 66 54 50 56C34 54 26 40 26 8ZM30 84L70 84L72 96L28 96Z',C.amarelo]],'M25 7L75 7C75 40 66 55 50 56C34 55 25 40 25 7M26 16C4 12 8 42 31 42M74 16C96 12 92 42 69 42M50 56L50 84M30 84L70 83L73 97L27 97L30 83M38 18L39 32'],
  '🧺':[[['M10 50L90 50L78 94L22 94Z',C.laranja],['M26 48C26 22 46 22 46 48ZM52 48C52 16 76 18 76 48Z','#fff']],'M8 50L92 49L78 95L22 95L9 49M26 48C26 22 46 22 46 48M52 48C52 16 76 18 76 48M32 52L36 94M50 52L50 94M68 52L64 94M14 66L86 65M18 80L82 79M12 48C14 -8 88 -8 89 48'],
  '🥬':[[['M50 96C10 84 0 50 16 40C10 20 34 14 38 18C46 0 66 4 66 18C90 14 94 34 84 42C100 56 88 88 50 96Z',C.verde]],'M50 97C10 84 -1 50 16 40C9 20 33 13 38 18C46 -1 67 4 66 18C90 13 95 34 84 42C101 56 88 89 48 96M50 96C48 70 50 44 52 28M50 78L28 56M51 72L74 52M51 54L36 38M52 48L66 34'],
  '🎲':[[['M50 6L92 26L50 46L8 26Z','#fff'],['M8 26L50 46L50 96L8 74Z',C.vermelho],['M92 26L50 46L50 96L92 74Z','#f7b3b5']],'M50 5L93 26L50 47L7 26L52 4M7 26L8 75L50 97L93 74L93 26M50 47L50 96M49 25L52 27M22 48L24 52M34 72L36 76M64 72L66 68M72 60L74 56M80 48L82 44'],
};
const desenho = (id, x, y, t, w = 5) => {
  const d = DES[id]; if (!d) return `<text x="${x}" y="${y + t * .85}" font-size="${t * .9}">${id}</text>`;
  return `<g transform="translate(${x} ${y}) scale(${t / 100})">${d[0].map(([m, c]) => mancha(m, c, 5, 4)).join('')}${tinta(d[1], w, {tremor: 1.1, passo: 6})}</g>`;
};
const icone = a => DES[a.id] ? a.id : a.icone;

