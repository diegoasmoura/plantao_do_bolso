// Peças e cenas desenhadas. Usadas pelos cenários e pela abertura do Plantão e do De Olho.
// Uma cena é [fundo, cor da parede ou do céu, cor do chão, peças, ar]. Peça: "nome centro% largura [altura do chão]", em rem.
// As 3 primeiras peças ficam na frente; as outras, no fundo. "ar" é o que cai ou flutua: chuva, neve, folhas, brilho.
const R = (x, y, w, h, f, rx = 3) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}"/>`;
const C = (x, y, r, f) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}"/>`;
const D = (d, f = 'none') => `<path d="${d}" fill="${f}"/>`;
const V = '#d8472b', O = '#ffc93c', A = '#3f7fc4', G = '#3f9a63', B = '#fff3e0', M = '#a8683c', K = '#37343f', RS = '#f29bb0', RX = '#8a5bb5', CZ = '#b9c3cc', LJ = '#f0913a';
const PECAS = { // nome: [altura para 100 de largura, desenho]
  placas: [150, R(45, 10, 10, 136, M) + D('M14 18h58l16 16-16 16H14z', O) + D('M86 60H28L12 76l16 16h58z', RS) + D('M50 88q-16-9-12-18 5-7 12 0 7-7 12 0 4 9-12 18z', V) + D('M42 34q-4-12 8-12t8 12q-3 3-3 6h-10q0-3-3-6zM45 44h10', B) + R(30, 140, 40, 8, K)],
  bancada: [112, R(45, 50, 10, 18, K) + R(10, 2, 80, 52, K, 6) + R(16, 8, 68, 40, '#bfe3ff') + D('M6 76h88l-6 34H12z', V) + R(0, 66, 100, 12, B) + R(24, 86, 52, 14, B) + C(50, 93, 4, V) + D('M34 93h6M60 93h6') + D('M16 66V56') + C(16, 52, 4.5, K)],
  bancoPraca: [62, R(12, 4, 7, 54, K, 1) + R(81, 4, 7, 54, K, 1) + R(6, 54, 16, 6, K) + R(78, 54, 16, 6, K) + R(4, 6, 92, 10, M) + R(4, 20, 92, 10, M) + R(0, 36, 100, 10, M)],
  jantar: [88, D('M13 50v36h8V50zM79 50v36h8V50z', M) + '<path d="M42 10q-6-5 0-10M56 10q-6-5 0-10" fill="none" class="fumaca"/>' + D('M30 24h-7v8h7M68 24h7v8h-7') + D('M30 20h38v14q0 8-8 8H38q-8 0-8-8z', V) + D('M27 20q2-7 22-7t22 7z', '#b5361d') + C(49, 11, 3, K) + D('M80 18h13v20q0 4-4 4h-5q-4 0-4-4z', '#d5ecff') + D('M80 26h13v12q0 4-4 4h-5q-4 0-4-4z', LJ) + D('M7 32q-2-8 5-8 4-6 8 0 6 0 4 8z', G) + C(17, 29, 2.5, V) + D('M3 32h24q-1 10-9 10h-6q-8 0-9-10z', O) + D('M3 42h94l3 20q-6 6-12 0-7 6-13 0-6 6-12 0-7 6-13 0-6 6-13 0-6 6-12 0-7 6-13 0-6 6-12 0z', B) + D('M2 52h96')],
  pote: [130, R(30, 14, 12, 62, O, 1) + D('M30 14l6-12 6 12z', '#e7c39c') + '<g transform="rotate(12 62 50)">' + R(56, 20, 12, 60, V, 1) + D('M56 20l6-12 6 12z', '#e7c39c') + '</g><g transform="rotate(-6 50 50)">' + R(46, 26, 10, 50, A, 1) + D('M46 26l5-11 5 11z', '#e7c39c') + '</g>' + D('M18 62h64l-6 64H24z', G) + R(14, 58, 72, 12, '#2c7a49')],
  carrilhao: [210, D('M10 34L50 4l40 30z', M) + R(14, 34, 72, 64, M) + R(22, 98, 56, 78, '#8a5230') + R(10, 174, 80, 32, M) + C(50, 65, 25, B) + D('M50 65V47M50 65l12 7') + [0, 90, 180, 270].map(a => `<path d="M50 44v4" transform="rotate(${a} 50 65)"/>`).join('') + R(32, 106, 36, 60, '#4a2d1d') + D('M50 108v36') + C(50, 148, 8, O)],
  relogioRua: [200, R(45, 84, 10, 106, K) + R(32, 186, 36, 10, K) + C(50, 48, 44, K) + C(50, 48, 35, B) + [0, 90, 180, 270].map(a => `<path d="M50 18v7" transform="rotate(${a} 50 48)"/>`).join('') + D('M50 48V27M50 48l14 8') + C(50, 48, 3.5, V)],
  cavalete: [126, D('M20 8L8 122M80 8l12 114') + D('M18 6h64l8 98H10z', M) + D('M25 14h50l6 80H19z', O) + D('M36 72l28-36') + C(38, 42, 7, V) + C(62, 66, 7, V)],
  maleta: [84, D('M36 22V8h28v14') + R(4, 20, 92, 60, B, 9) + R(40, 32, 20, 38, G, 2) + R(31, 41, 38, 20, G, 2) + '<path d="M42 43h16v16H42z" fill="#3f9a63" stroke="none"/>'],
  quebreVidro: [118, R(4, 4, 92, 110, V, 6) + R(13, 30, 74, 74, '#d5ecff') + '<g transform="rotate(-8 50 70)">' + R(22, 52, 56, 38, RX, 6) + R(22, 59, 56, 8, K, 0) + R(28, 73, 12, 9, O) + '</g>' + D('M19 44l9-8M19 54l19-17') + R(22, 10, 56, 13, B) + D('M30 16.5h40')],
  holerite: [130, R(8, 4, 84, 122, B) + R(18, 14, 40, 10, A) + D('M18 38h64M18 50h64M18 62h64M18 74h40M18 92h64') + R(52, 100, 30, 14, O)],
  tesoura: [130, D('M45 74L27 6q12 2 18 14l14 54zM55 74L73 6q-12 2-18 14L41 74z', CZ) + '<g fill="none"><path d="M44 70L34 88M56 70l10 18" stroke="#15131c" stroke-width="13"/><path d="M44 70L34 88M56 70l10 18" stroke="#d8472b" stroke-width="7"/><ellipse cx="28" cy="104" rx="15" ry="18" stroke="#15131c" stroke-width="14"/><ellipse cx="72" cy="104" rx="15" ry="18" stroke="#15131c" stroke-width="14"/><ellipse cx="28" cy="104" rx="15" ry="18" stroke="#d8472b" stroke-width="8"/><ellipse cx="72" cy="104" rx="15" ry="18" stroke="#d8472b" stroke-width="8"/></g>' + C(50, 66, 4, K)],
  arquivo: [140, R(14, 4, 72, 134, CZ) + [10, 54, 98].map(y => R(22, y, 56, 36, '#93a1ad') + R(40, y + 12, 20, 8, K)).join('')],
  prateleira: [140, R(4, 4, 92, 134, M) + [8, 52, 96].map((y, i) => R(9, y, 82, 38, '#6d4226') + [0, 1, 2, 3].map(k => R(13 + k * 19, y + 10 + (k + i) % 2 * 6, 15, 28 - (k + i) % 2 * 6, [V, O, G, A, RS][(k + i * 2) % 5])).join('')).join('')],
  carrinho: [98, C(46, 14, 10, V) + R(58, 4, 18, 20, O) + D('M20 22h76l-11 34H30z', CZ) + D('M36 22l5 34M55 22v34M75 22l-5 34M25 39h66') + D('M3 10h13l17 62h52') + D('M4 10h12', V) + C(42, 84, 8, K) + C(78, 84, 8, K) + D('M42 72v6M78 72v6') + C(42, 84, 2.5, B) + C(78, 84, 2.5, B)],
  seta: [110, D('M4 92L34 60l18 16 30-40-14-2L96 4v34l-8-8-34 52-19-16-21 32z', V)],
  casa: [110, R(14, 46, 72, 62, B) + D('M4 50L50 8l46 42z', V) + R(42, 70, 20, 38, M) + R(20, 60, 16, 16, A) + R(68, 60, 14, 16, A) + R(70, 12, 10, 20, M) + C(57, 90, 1.5, K)],
  correio: [130, R(44, 60, 12, 68, M) + D('M14 62V36a18 18 0 0 1 18-18h40a18 18 0 0 1 18 18v26z', A) + D('M14 62V36a18 18 0 0 1 36 0v26z', '#2f639b') + D('M76 40V14h14v10H76', V) + R(22, 38, 20, 6, K)],
  arvore: [140, R(43, 84, 14, 54, M) + D('M50 4c18 0 28 12 26 24 14 4 20 18 14 32-6 16-22 20-40 28C32 80 16 76 10 60 4 46 10 32 24 28 22 16 32 4 50 4z', G)],
  destinos: [120, R(46, 60, 8, 58, K) + R(4, 6, 92, 62, K) + [14, 28, 42, 54].map((y, i) => R(12, y, 34, 7, O, 1) + R(54, y, 12, 7, B, 1) + C(80, y + 4, 3, i % 2 ? V : G)).join('')],
  aviao: [60, D('M46 22L60 6h8l-5 16z', '#2f639b') + D('M3 34Q6 20 26 20h42L82 3h12l-5 21q8 4 5 10-3 8-20 8H26Q6 42 3 34z', B) + D('M74 13l8-10h12l-3 12z', V) + D('M9 27q5-6 14-7v8z', '#bfe3ff') + [34, 42, 50, 58, 66].map(x => R(x - 2, 25, 4, 5, A, 1)).join('') + D('M76 30h16l7 7H86z', A) + R(34, 43, 17, 9, CZ, 4) + D('M38 35h20l22 22H67z', A)],
  mala: [104, D('M36 24V6h28v18') + R(8, 24, 84, 72, LJ, 8) + D('M26 24v72M74 24v72') + R(42, 50, 24, 16, B) + C(22, 99, 4, K) + C(78, 99, 4, K)],
  bolo: [104, R(6, 92, 88, 8, CZ) + R(14, 58, 72, 34, RS) + D('M14 56h72v10q-9 12-18 0t-18 0-18 0-18 0z', B) + R(26, 30, 48, 27, B) + D('M26 30h48v7q-6 9-12 0t-12 0-12 0-12 0z', RS) + [38, 50, 62].map(x => R(x - 2, 14, 4, 16, A, 1) + D(`M${x} 2q6 8 0 11q-6-3 0-11`, O)).join('')],
  baloes: [150, D('M30 56q10 50 20 90M70 50q-8 50-20 96M50 40v106') + [[28, 34, V], [72, 28, A], [50, 24, O]].map(([x, y, f]) => `<ellipse cx="${x}" cy="${y}" rx="20" ry="25" fill="${f}"/>`).join('')],
  cofrinho: [88, D('M28 62l-2 20h13l3-14zM66 64l1 18h13l2-22z', '#e07f9a') + D('M8 42q-8-2-5-10 4-5 7 0') + '<ellipse cx="50" cy="44" rx="40" ry="28" fill="#f29bb0"/>' + D('M62 20l4-14q12 2 14 14z', '#e07f9a') + '<ellipse cx="88" cy="46" rx="9" ry="11" fill="#f7b9c8"/><path d="M86 43v5M91 43v5"/>' + C(73, 37, 3.4, K) + D('M36 22q12-5 24-1') + D('M70 56q6 5 12 1') + C(47, 9, 8, O) + '<path d="M47 5v8"/>'],
  geladeira: [160, R(14, 4, 72, 146, B, 8) + D('M14 56h72') + R(22, 22, 6, 24, K) + R(22, 70, 6, 36, K) + R(52, 18, 16, 14, O) + R(60, 72, 14, 18, A) + C(48, 96, 5, V) + D('M22 150v8M78 150v8')],
  fogao: [120, R(10, 34, 80, 82, CZ) + R(20, 62, 60, 40, K) + [26, 42, 58, 74].map(x => C(x, 47, 4.5, B)).join('') + R(24, 14, 34, 20, V) + D('M58 22h22') + '<path d="M34 8q-5-4 0-8M46 8q-5-4 0-8" fill="none" class="fumaca"/>'],
  caixa24: [140, R(12, 4, 76, 134, A, 6) + R(22, 14, 56, 34, '#bfe3ff') + R(22, 56, 34, 24, K) + [0, 1, 2].map(i => [0, 1, 2].map(j => R(25 + i * 10, 59 + j * 7, 7, 4, B, 1)).join('')).join('') + R(62, 58, 16, 6, K) + R(24, 94, 52, 10, K) + R(32, 98, 36, 24, '#9fd9ae') + C(50, 110, 6, B)],
  moedas: [90, [[26, 4], [72, 2], [50, 5]].map(([x, n]) => Array.from({length:n}, (_, i) => `<ellipse cx="${x}" cy="${80 - i * 12}" rx="22" ry="8" fill="${O}"/><path d="M${x - 22} ${80 - i * 12}v-6M${x + 22} ${80 - i * 12}v-6"/><ellipse cx="${x}" cy="${73 - i * 12}" rx="22" ry="8" fill="#ffe08a"/>`).join('')).join('')],
  investigacao: [84, R(3, 3, 94, 78, M) + R(9, 9, 82, 66, '#d9a86c') + R(16, 16, 18, 22, B) + R(64, 14, 20, 20, B) + R(40, 44, 20, 24, B) + R(70, 48, 14, 16, O) + R(16, 52, 14, 14, A) + '<path d="M25 18L74 16 50 46 25 18M50 46l27 4M50 46L23 54" fill="none" stroke="#d8472b" stroke-width="2"/>' + C(25, 27, 5, K) + C(74, 25, 5, K) + C(50, 56, 5, K)],
  lupa: [120, D('M58 66l10-8 26 46-12 12z', M) + C(40, 40, 34, '#bfe3ff') + D('M20 34q6-14 20-16')],
  tv: [90, D('M30 4l18 16L70 2') + R(4, 20, 92, 62, M, 8) + R(12, 28, 60, 46, '#bfe3ff', 8) + D('M36 40l20 11-20 11z', V) + C(84, 38, 5, O) + C(84, 54, 5, B) + D('M20 82v7M80 82v7')],
  churrasqueira: [128, D('M34 72L20 124M66 72l14 52M50 76v48') + D('M8 44h84q-2 34-42 34T8 44z', V) + R(4, 36, 92, 10, K) + [16, 40, 64].map(x => D(`M${x} 34q-2-12 10-12t12 12z`, M)).join('') + D('M22 12q-6-6 0-12M50 10q-6-6 0-12M78 12q-6-6 0-12') + C(20, 124, 4, K) + C(80, 124, 4, K)],
  flamingo: [104, '<ellipse cx="50" cy="84" rx="46" ry="17" fill="#f29bb0"/><ellipse cx="54" cy="79" rx="25" ry="7" fill="#7fd0e6"/>' + D('M8 80Q2 58 22 52q16-6 12-22-4-14-18-10Q2 26 8 10 18-4 34 4q18 10 12 34-4 14-14 20-8 8-2 20-14 8-22 2z', '#f7b9c8') + D('M12 12Q0 14 2 28q10-2 14-8z', K) + C(24, 13, 3, K) + D('M70 70q20-18 26-2-2 12-18 12z', '#e07f9a')],
  gelo: [116, D('M38 22L26 6l12 4 7-8 7 8 9-7 2 8 12-3-13 14z', '#d5ecff') + D('M38 28Q10 34 10 58l-4 48q0 8 8 8h72q8 0 8-8l-4-48Q90 34 62 28z', '#bfe3ff') + R(36, 20, 28, 9, V) + [[30, 40], [54, 36], [70, 50], [16, 56], [42, 56]].map(([x, y]) => D(`M${x} ${y + 5}l9-5 9 5v11l-9 5-9-5z`, '#fff') + D(`M${x} ${y + 5}l9 5 9-5M${x + 9} ${y + 10}v11`)).join('') + R(14, 78, 72, 28, A) + '<path d="M32 87q-8-4-9 5t9 6v-5h-4M48 86h-7v12h7M41 92h6M55 86v12h7" fill="none" stroke="#fff3e0"/><ellipse cx="72" cy="92" rx="5" ry="6" fill="none" stroke="#fff3e0"/>'],
  jacare: [76, D('M80 64Q101 62 99 40 97 20 85 8 88 30 74 40z', G) + D('M26 24l5-12 7 10 7-13 7 13 7-13 7 13 7-11 6 14z', '#2c7a49') + R(24, 22, 58, 40, G, 8) + R(34, 40, 25, 15, '#8fd3a0', 5) + R(59, 40, 25, 15, '#8fd3a0', 5) + R(28, 54, 60, 13, G, 5) + D('M32 67v8h10v-8zM74 67v8h10v-8z', '#2c7a49') + D('M8 56h28v11H12q-6 0-4-11z', '#5cb37a') + D('M7 49l4 8 4-8 4 8 4-8 4 8 4-8z', B) + D('M38 50H8q-8 0-7-8 1-7 10-8l8-2q0-13 10-13 11 0 11 13v10q0 8-2 8z', '#5cb37a') + C(28, 29, 6, B) + C(26, 29, 2.4, K) + D('M7 40v.1')],
  elevador: [112, R(4, 4, 10, 106, CZ) + R(86, 4, 10, 106, CZ) + D('M14 62h72v8H14z', O) + '<g transform="translate(12 16) scale(.76)">' + D('M6 46V32l14-4 12-20h36l14 18 12 6v14z', V) + D('M26 27l9-14h12v14zM52 27V13h13l10 14z', '#d5ecff') + C(26, 48, 10, K) + C(74, 48, 10, K) + C(26, 48, 4, B) + C(74, 48, 4, B) + '</g>' + R(0, 106, 24, 6, K) + R(76, 106, 24, 6, K)],
  pneus: [98, [70, 43, 16].map((y, k) => `<path d="M8 ${y}v14q0 12 42 12t42-12V${y}z" fill="#37343f"/><g stroke="none" fill="#77737f">${[14, 26, 38, 50, 62, 74].map((x, i) => `<path d="M${x + k % 2 * 4} ${y + 11 + [1, 4, 5, 5, 4, 2][i]}l7-2v8l-7 1z"/>`).join('')}</g><ellipse cx="50" cy="${y}" rx="42" ry="14" fill="#4b4855"/>`).join('') + '<ellipse cx="50" cy="16" rx="25" ry="8" fill="#b9c3cc"/><ellipse cx="50" cy="17.5" rx="18" ry="5" fill="#15131c"/>'],
  ferramentas: [104, R(4, 4, 92, 96, '#4f6f86') + D('M22 22q-8 12 4 18v44h10V40q12-6 4-18l-4 10h-8z', CZ) + D('M56 20h26v14H74v50H64V34h-8z', M) + D('M54 18h30v16H54z', CZ)],
  biscoito: [116, D('M14 10l8 6 8-6 8 6 8-6 8 6 8-6 8 6 8-6 8 6v96l-8-6-8 6-8-6-8 6-8-6-8 6-8-6-8 6-8-6z', V) + D('M16 34h68v22H16z', B) + C(50, 78, 18, '#d9a05c') + C(44, 73, 2.6, M) + C(56, 76, 2.6, M) + C(48, 86, 2.6, M)],
  promocao: [150, R(46, 86, 8, 56, K) + R(30, 140, 40, 8, K) + D('M50 2l10 12 15-7 3 16 17 1-6 15 12 11-14 9 4 16-17 1-4 15-14-8-12 11-9-14-16 5 0-17-17-3 8-15L0 38l15-8-2-17 17 2z', O) + D('M36 62l28-30') + C(38, 36, 6, V) + C(62, 58, 6, V)],
  redacao: [86, R(8, 2, 84, 50, K) + R(13, 7, 74, 40, '#14506a', 1) + D('M18 38l14-12 12 8 16-18 20 12', 'none') + R(18, 11, 20, 6, V) + R(2, 56, 96, 8, M) + R(10, 64, 8, 20, M) + R(82, 64, 8, 20, M)],
  sofa: [66, R(14, 6, 72, 42, V, 10) + R(4, 24, 18, 34, '#b5361d', 8) + R(78, 24, 18, 34, '#b5361d', 8) + R(22, 34, 28, 18, LJ) + R(50, 34, 28, 18, LJ) + D('M14 58v6M86 58v6')],
  carro: [62, D('M6 46V32l14-4 12-20h36l14 18 12 6v14z', A) + D('M26 27l9-14h12v14zM52 27V13h13l10 14z', '#d5ecff') + C(26, 48, 10, K) + C(74, 48, 10, K) + C(26, 48, 4, B) + C(74, 48, 4, B) + R(88, 34, 8, 5, O, 1)],
  calendario: [104, R(6, 12, 88, 90, B) + R(6, 12, 88, 24, V) + D('M28 4v16M72 4v16') + [0, 1, 2, 3].map(i => [0, 1, 2].map(j => R(14 + i * 19, 44 + j * 18, 13, 12, i + j === 3 ? O : '#d9dfe4', 1)).join('')).join('')],
  mochila: [120, D('M36 18V6h28v12') + R(14, 16, 72, 98, RX, 22) + R(24, 62, 52, 42, '#a77fd0', 8) + D('M24 46h52M50 62v12') + R(4, 60, 12, 40, '#6f4796') + R(84, 60, 12, 40, '#6f4796')],
  lanchonete: [120, D('M12 40v26M88 40v26') + D('M4 10h92v24q-8 10-15 0-8 10-16 0-7 10-15 0-8 10-16 0-7 10-15 0-8 10-15 0z', V) + D('M19 10v24M50 10v24M81 10v24') + R(10, 74, 80, 44, M) + R(22, 84, 56, 24, O) + D('M32 96h36') + [28, 46, 64].map(x => D(`M${x + 1} 45q1 5 5 8 4 4 3 8-1 4-9 4t-9-4q0-4 4-8t6-8z`, LJ)).join('') + R(16, 63, 68, 5, CZ) + R(4, 67, 92, 10, B)],
  coxinha: [112, '<ellipse cx="50" cy="101" rx="48" ry="9" fill="#b9c3cc"/>' + D('M12 90l-8 8 12 2 6 7 12-4 16 6 16-6 12 4 6-7 12-2-8-8z', B) + D('M54 3q1 22 18 37 20 17 20 36 0 26-42 26T8 76q0-20 20-36Q46 24 54 3z', LJ) + D('M69 37q-11-3-12 6-10 1-7 11-6 8 3 12 1 10 12 8 7 7 14 1l12-6Q90 55 69 37z', B) + '<path d="M62 48l8 5M58 59l10 2M75 54l5 5M68 68l8 1" stroke="#d98a3c"/>' + D('M45 32l-3 4M32 46l4 3M41 58l-4 3M21 62l1 5M30 78l5 2M46 84l4-2M64 88l5 1')],
  copo: [130, D('M62 34L72 4h16') + D('M16 34h68l-10 92H26z', V) + R(10, 26, 80, 12, B) + D('M22 66h56l-4 28H25z', B)],
  caixas: [110, R(6, 56, 54, 50, '#cf9658') + R(50, 70, 44, 36, '#b87c40') + R(24, 16, 44, 40, '#dba970') + D('M28 56v18h12V56M40 16v14h12V16M68 70v12h10V70')],
  envelope: [72, R(4, 6, 92, 60, B) + D('M4 8l46 34L96 8M4 66l32-34M96 66L64 32') + C(50, 42, 9, V)],
  pizza: [100, D('M50 96L6 20q44-28 88 0z', O) + D('M6 20q44-28 88 0l-5 10q-39-22-78 0z', M) + C(40, 44, 7, V) + C(62, 40, 7, V) + C(51, 66, 6, V)],
  balanca: [112, R(46, 14, 8, 84, K) + R(26, 98, 48, 10, M) + D('M10 34L90 16M10 34L0 66M10 34l14 32M90 16L78 48M90 16l10 32') + D('M-2 66h28q-2 14-14 14T-2 66zM76 48h26q-2 14-13 14T76 48z', O) + C(50, 14, 6, V) + C(8, 60, 5, O) + C(17, 60, 5, O)],
  cafe: [90, '<path d="M30 20q-8-8 0-16M48 20q-8-8 0-16" fill="none" class="fumaca"/>' + D('M76 38h10q10 14-4 24H72') + D('M10 28h68l-6 46q-2 8-10 8H26q-8 0-10-8z', B) + D('M11 34h66l-1 10H12z', M) + R(4, 82, 80, 6, CZ)],
  natal: [140, R(43, 116, 14, 20, M) + D('M50 14l24 36H62l22 32H66l26 36H8l26-36H16l22-32H26z', G) + D('M50 2l4 9 9 1-7 6 2 9-8-5-8 5 2-9-7-6 9-1z', O) + [[44, 46, V], [58, 70, A], [38, 78, O], [30, 104, V], [66, 102, RS]].map(([x, y, f]) => C(x, y, 4.5, f)).join('')],
  presente: [96, R(10, 40, 80, 52, V) + R(4, 26, 92, 18, LJ) + R(42, 26, 16, 66, O) + D('M50 26Q22 24 26 8q16-6 24 18 8-24 24-18 4 16-24 18z', O)],
  ampulheta: [140, D('M20 14h60q0 34-24 54v8q24 20 24 54H20q0-34 24-54v-8Q20 48 20 14z', '#d5ecff') + D('M28 36h44q-6 18-22 30-16-12-22-30zM24 128q4-22 26-26 22 4 26 26z', O) + D('M50 66v34') + R(10, 4, 80, 12, M) + R(10, 126, 80, 12, M)],
  lousa: [84, D('M24 62L12 84M76 62l12 22') + R(3, 3, 94, 62, M) + R(9, 9, 82, 50, '#2f6b52') + '<path d="M18 22h26M18 32h18M18 46h34M62 46V30M70 46V22M78 46V36" stroke="#fff3e0" fill="none"/>'],
  calculadora: [130, R(10, 4, 80, 122, K, 8) + R(20, 14, 60, 22, '#bfe6c4') + [0, 1, 2, 3].map(j => [0, 1, 2].map(i => R(20 + i * 21, 46 + j * 19, 17, 14, i === 2 ? LJ : B)).join('')).join('')],
  cartao: [66, R(3, 4, 94, 58, RX, 8) + R(3, 14, 94, 10, K, 0) + R(12, 32, 18, 13, O) + D('M12 54h40') + C(74, 47, 9, V) + C(84, 47, 9, O)],
  broto: [120, D('M20 78h60l-8 40H28z', M) + R(14, 68, 72, 12, '#c98252') + D('M50 68V32') + D('M50 40Q20 42 18 14q30-2 32 26zM50 34q0-28 32-28 0 28-32 28z', G)],
  moedeira: [150, D('M20 108h60l-8 40H28z', M) + R(14, 98, 72, 12, '#c98252') + D('M50 98V24M50 72L24 50M50 60l28-24M50 86l26-8M50 90L34 80', 'none') + D('M50 92q-16 2-20-8 14-4 20 8zM50 66q10-14 18-8-4 10-18 8z', G) + [[50, 16], [20, 46], [81, 33], [79, 76]].map(([x, y]) => C(x, y, 14, O) + C(x, y, 9.5, '#ffe08a') + D(`M${x + 3} ${y - 4}q-6-2-6 1t3 3 3 3-6 1M${x} ${y - 7}v14`)).join('')],
  regador: [84, D('M66 34q30-6 28 18-2 18-26 20') + D('M32 52L12 26l6-5 22 18z', '#2f639b') + D('M4 26l18-14 4 6L8 32z', '#2f639b') + D('M30 30h38l6 48H24z', A) + '<ellipse cx="49" cy="30" rx="19" ry="5" fill="#2f639b"/>' + D('M34 28q15-26 30 0') + D('M2 40v7M9 46v7M3 56v7')],
  mesa: [86, R(30, 4, 40, 30, K) + R(35, 9, 30, 20, '#bfe3ff', 1) + R(46, 34, 8, 8, K) + R(4, 42, 92, 8, M) + R(62, 50, 28, 34, M) + R(68, 58, 16, 6, O) + R(10, 50, 8, 34, M) + R(76, 30, 10, 12, V)],
  caixaPertences: [110, R(10, 52, 80, 54, '#cf9658') + D('M10 52L0 38h24l8 14M90 52l10-14H76l-8 14') + D('M34 52V26') + D('M34 30Q12 28 14 8q22 0 20 22zM34 26q0-18 18-20 2 18-18 20z', G) + R(52, 22, 24, 30, B) + C(64, 34, 6, RS) + R(36, 70, 28, 12, B)],
  relogio: [100, C(50, 50, 46, B) + [0, 90, 180, 270].map(a => `<path d="M50 10v8" transform="rotate(${a} 50 50)"/>`).join('') + '<path d="M50 50V22" class="gira"/><path d="M50 50l17 10" class="gira lento"/>' + C(50, 50, 4, V)],
  cofre: [106, R(14, 94, 18, 10, K) + R(68, 94, 18, 10, K) + R(3, 4, 94, 92, '#6f808c', 7) + R(14, 14, 74, 72, '#a9b7c1', 4) + R(8, 22, 10, 16, K) + R(8, 62, 10, 16, K) + [0, 60, 120, 180, 240, 300].map(a => `<g transform="rotate(${a} 44 54)">${R(41.5, 30, 5, 22, CZ, 1)}${C(44, 29, 4.5, O)}</g>`).join('') + C(44, 54, 12, O) + C(44, 54, 4, K) + R(68, 22, 14, 20, K) + [0, 1, 2].map(j => [0, 1].map(i => `<circle cx="${72.5 + i * 5}" cy="${27 + j * 5}" r="1.6" fill="#ffc93c" stroke="none"/>`).join('')).join('') + R(72, 54, 7, 22, B)],
  banco: [110, D('M4 36L50 6l46 30z', B) + R(8, 36, 84, 10, CZ) + [16, 36, 56, 76].map(x => R(x, 46, 10, 46, B, 1)).join('') + R(4, 92, 92, 14, CZ) + C(50, 26, 6, O)],
  boletos: [112, '<g transform="rotate(-13 50 110)">' + R(14, 14, 58, 88, '#ffd9a0') + '</g><g transform="rotate(10 50 110)">' + R(20, 8, 66, 92, '#ffe9c4') + '</g>' + R(14, 14, 70, 94, B) + R(21, 21, 26, 9, A) + D('M21 39h38M21 48h24') + '<g stroke="none">' + [[21, 3], [26, 1.5], [30, 4], [36, 1.5], [40, 2], [45, 4], [51, 1.5], [55, 3], [60, 1.5], [64, 4], [70, 2], [74, 3]].map(([x, w]) => R(x, 57, w, 20, K, 0)).join('') + '</g><path d="M15 84h68" stroke-dasharray="5 6"/>' + R(21, 91, 26, 10, O) + D('M56 96h20') + C(80, 24, 15, V) + '<path d="M80 15v10M80 32v.1" stroke="#fff3e0"/>'],
  iceberg: [140, D('M16 58L30 30l10 4L52 6l16 24 8-4 12 32z', '#eef8ff') + D('M52 6l16 24-8 28H48z', '#c5e4f2') + D('M30 30l-4 28h14l0-24z', '#d8edf7') + D('M4 58h92l-8 34-22 14-12 30-18-22-20-8z', '#8ccbe4') + D('M48 58l6 78 12-30 8-48z', '#6fb3d2')],
  barco: [96, R(47, 6, 6, 60, M) + D('M56 8q34 22 34 50H56zM44 16q-22 18-26 42h26z', B) + D('M4 66h92l-14 26H20z', V)],
  haltere: [70, R(20, 28, 60, 12, CZ) + [[4, 16, 12, 36], [14, 4, 14, 60], [72, 4, 14, 60], [84, 16, 12, 36]].map(a => R(...a, K)).join('')],
  onibus: [74, R(3, 6, 94, 54, O, 8) + [10, 28, 46].map(x => R(x, 14, 15, 18, '#bfe3ff')).join('') + R(68, 14, 22, 40, '#bfe3ff') + D('M79 14v40M3 42h62') + C(24, 60, 10, K) + C(60, 60, 10, K) + [17, 35, 53].map(x => C(x, 25, 5, M)).join('')],
  paraquedas: [130, D('M4 46Q8 4 50 4t46 42q-12-10-23 0-11-10-23 0-11-10-23 0Q16 36 4 46z', V) + D('M27 46Q30 8 50 4q20 4 23 42-11-10-23 0-11-10-23 0z', B) + D('M4 46l36 44M96 46L60 90M27 46l17 44M73 46L56 90') + R(30, 88, 40, 36, '#9fd9ae') + C(50, 106, 9, B)],
  guardasol: [130, D('M52 40l-4 88') + D('M4 48Q16 8 54 8t42 48q-12-10-22-2-10-12-24-4-10-12-22-2-12-10-24 0z', V) + D('M28 48q4-30 26-40 10 20-4 42-10-12-22-2z', O)],
  trem: [66, D('M14 8q-8-1-6-6 5-5 10 0 8-3 9 3 0 5-6 4z', B) + D('M12 12h14l-3 14h-8z', K) + R(6, 25, 34, 24, V, 7) + D('M29 25q0-7 4-7t4 7z', O) + R(38, 10, 22, 39, V) + R(43, 17, 12, 13, '#bfe3ff') + R(34, 5, 30, 7, K) + C(8, 37, 5, O) + D('M8 49L1 61h14V49z', CZ) + D('M60 46h8') + R(67, 16, 32, 33, A) + R(65, 10, 36, 7, K) + R(71, 23, 10, 12, B) + R(85, 23, 10, 12, B) + R(10, 46, 50, 6, K) + [22, 36].map(x => C(x, 56, 7, K) + C(x, 56, 2.5, O)).join('') + C(52, 54, 9, K) + C(52, 54, 3, O) + [75, 91].map(x => C(x, 56, 7, K) + C(x, 56, 2.5, O)).join('') + D('M22 56h30')],
  montanha: [90, D('M2 88L36 14l18 34L68 24l30 64z', '#7b94ad') + D('M36 14L23 42l8-4 6 8 6-8 7 2zM68 24L58 41l7-2 5 7 4-7 3 2z', B)],
  bolaNeve: [100, '<g transform="rotate(-38 18 24)">' + R(0, 8, 34, 24, '#9fd9ae') + C(14, 20, 5, B) + '</g><g transform="rotate(24 84 20)">' + R(72, 2, 24, 34, B) + D('M77 9h14M77 15h14') + '</g>' + D('M50 8q10-5 18 2 10 0 14 9 9 5 9 15 6 8 2 18 2 11-6 18-3 11-13 14-8 9-18 7-10 5-19 0-11 1-16-8-10-4-11-14-7-8-3-18-3-11 5-18 2-11 12-14 7-10 17-8 4-4 9-3z', '#fff') + '<path d="M88 50q-4 30-32 32-24 0-36-18 0 8 6 12 5 10 16 8 10 5 18 0 12 1 17-8 10-4 12-14 5-5-1-12z" fill="#cfe2f0" stroke="none"/>' + C(62, 60, 11, O) + D('M62 54v12') + D('M28 40q6-12 18-15M54 34q8 0 12 6M30 62q6 8 14 9') + D('M0 98q2-8 10-6 6-6 13 0 6 0 7 6zM76 98q3-7 10-5 8-3 11 5z', '#fff')],
  boneco: [140, C(50, 106, 30, B) + C(50, 62, 22, B) + C(50, 28, 16, B) + R(34, 8, 32, 8, K) + R(40, -4, 20, 14, K) + D('M50 28l18 4-18 4z', LJ) + C(44, 24, 2, K) + C(56, 24, 2, K) + D('M28 58L8 44M72 58l20-14') + R(34, 42, 32, 8, V)],
  telefone: [150, R(14, 4, 72, 142, K, 12) + R(21, 18, 58, 108, '#bfe3ff') + C(50, 136, 5, B) + C(50, 50, 22, B) + '<path d="M42 45q0-9 8.5-9t8.5 8q0 6-8.5 9v5M50.5 65v.1" fill="none" stroke-width="5"/>' + R(28, 80, 44, 8, B) + C(36, 106, 11, V) + C(64, 106, 11, G)],
  anzol: [130, D('M18 108Q20 40 76 3l5 6Q34 46 30 108z', M) + D('M17 108q0-20 4-36l11 2q-3 18-3 34z', K) + D('M79 7v20') + '<g transform="rotate(-7 70 80)">' + R(42, 58, 58, 34, '#9fd9ae') + C(71, 76, 9, B) + R(47, 81, 8, 6, G, 1) + R(87, 63, 8, 6, G, 1) + '</g>' + D('M76 32h6v22q0 15-14 15T54 55l-5 1 8-14 9 12-6 1q1 8 8 8t8-9z', CZ) + C(79, 30, 4, CZ) + D('M6 102h36l-5 26H11z', A) + R(2, 97, 44, 8, '#2f639b')],
  alvo: [130, D('M30 80L14 128M70 80l16 48') + C(50, 48, 45, V) + C(50, 48, 32, B) + C(50, 48, 19, V) + C(50, 48, 7, O) + D('M50 48L88 12M80 10l8 2 2 8')],
  bandeira: [120, D('M4 116q46-60 92 0z', G) + R(48, 8, 6, 84, M) + D('M54 10h38l-10 14 10 14H54z', V)],
  estante: [140, R(6, 4, 88, 134, M) + [10, 52, 94].map((y, i) => R(12, y, 76, 36, '#6d4226') + [V, A, O, G, RX, B, LJ].map((f, k) => R(15 + k * 10, y + 6 + (k * 3 + i) % 4 * 3, 9, 30 - (k * 3 + i) % 4 * 3, [V, A, O, G, RX, B, LJ][(k + i * 3) % 7], 1)).join('')).join('')],
  tenda: [110, D('M8 50h84l6 56H2z', B) + D('M22 50l-4 56h16l3-56zM50 50v56h16l-4-56zM76 50l8 56h14l-6-56z', V) + D('M50 12L2 52q10 10 19 0 10 10 19 0 10 10 20 0 10 10 19 0 10 10 19 0z', V) + D('M50 12L40 54q10 6 20-2z', B) + D('M50 12V0h18l-6 5 6 5H50', O) + D('M40 106q0-30 10-36 10 6 10 36z', K)],
  cartola: [120, '<ellipse cx="50" cy="58" rx="46" ry="11" fill="#37343f"/><ellipse cx="50" cy="57" rx="31" ry="6" fill="#15131c"/>' + D('M38 28Q24 4 33 2q10 0 12 24zM55 26Q57 2 67 2q9 2-5 26z', B) + D('M38 20q-5-9-4-12M61 20q5-9 4-12') + D('M31 60V42q0-18 19-18t19 18v18z', B) + C(43, 40, 2.6, K) + C(57, 40, 2.6, K) + D('M47 46h6l-3 4z', RS) + D('M50 50v3M36 48l-9-2M36 52l-9 2M64 48l9-2M64 52l9 2') + '<path d="M4 58a46 11 0 0 0 92 0H81a31 6 0 0 1-62 0z" fill="#37343f" stroke="none"/>' + D('M4 58a46 11 0 0 0 92 0M19 57a31 6 0 0 0 62 0') + R(31, 56, 11, 9, B, 4) + R(58, 56, 11, 9, B, 4) + D('M20 67l7 46q23 9 46 0l7-46q-30 6-60 0z', K) + D('M21 72l3 16q26 7 52 0l3-16q-29 6-58 0z', V)],
  niquel: [130, R(8, 20, 76, 106, V, 10) + R(16, 38, 60, 34, B) + [17, 37, 57].map((x, i) => R(x, 39, 18, 32, B, 1) + C(x + 9, 55, 6, [O, G, RX][i])).join('') + D('M84 60h10V34') + C(94, 28, 7, O) + R(22, 90, 48, 16, K) + D('M22 20Q46-8 70 20z', O)],
  dados: [80, `<g transform="rotate(-10 32 46)">${R(6, 24, 48, 48, B, 8)}${C(18, 36, 4, K)}${C(42, 60, 4, K)}${C(30, 48, 4, K)}</g><g transform="rotate(12 74 52)">${R(56, 32, 38, 38, V, 7)}${C(66, 42, 3.5, B)}${C(84, 60, 3.5, B)}</g>`],
  manequim: [160, D('M50 126v28M30 156h40') + R(46, 20, 8, 12, '#e7c39c', 1) + C(50, 13, 11, '#e7c39c') + D('M34 28q16 8 32 0l14 26-12 6-4-8 6 74H30l6-74-4 8-12-6z', RX) + D('M36 78h28')],
  sacolas: [100, D('M18 40V22q12-14 24 0v18M58 48V32q12-14 24 0v16') + R(6, 36, 48, 60, V) + R(46, 46, 48, 50, O) + C(30, 66, 9, B) + D('M62 70h18')],
  cadeado: [120, D('M26 54V32q0-26 24-26t24 26v22h-12V34q0-14-12-14T38 34v20z', CZ) + R(12, 52, 76, 62, O, 8) + C(50, 78, 9, K) + D('M50 84v14')],
  pipoca: [120, [[26, 32], [42, 22], [60, 22], [76, 32], [34, 40], [52, 36], [68, 42]].map(([x, y]) => C(x, y, 12, '#ffe9a8')).join('') + D('M14 44h72l-12 72H26z', B) + D('M28 44h12l2 72H30zM58 44h12l-6 72H56z', V)],
  luminaria: [170, R(47, 50, 6, 108, K) + R(28, 156, 44, 10, K) + D('M30 6h40l18 46H12z', O)],
  caderno: [120, R(14, 4, 80, 112, A) + R(26, 12, 60, 96, B) + D('M34 30h44M34 46h44M34 62h30M34 78h44') + [16, 36, 56, 76, 96].map(y => D(`M6 ${y}h18`)).join('') + D('M66 60l5 6 10-13')],
  lapis: [150, D('M36 24h28v94L50 146 36 118z', O) + D('M36 118h28l-14 28z', '#e7c39c') + R(36, 4, 28, 16, RS) + R(36, 18, 28, 8, CZ) + D('M46 136l4 10 4-10z', K)],
  vento: [70, D('M4 22h56q16 0 14-12-6-10-16-2M4 38h78q14 2 12 14-8 10-16 2M14 54h40q10 2 8 10-6 4-10 0')],
  nota: [52, R(3, 4, 94, 44, '#9fd9ae') + C(50, 26, 13, B) + R(9, 10, 10, 8, G) + R(81, 34, 10, 8, G)],
  moeda: [100, C(50, 50, 46, O) + C(50, 50, 36, '#ffe08a') + '<path d="M62 36q-4-7-13-7-12 0-12 10 0 9 13 11 14 2 14 12 0 10-14 10-11 0-15-8M50 20v60" fill="none" stroke-width="6"/>'],
  nuvem: [56, D('M22 50Q4 50 5 36t18-14Q28 4 46 6q16 0 20 14 26-4 28 14 0 16-18 16z', B)],
  sol: [100, `<g class="gira lento">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => `<path d="M50 4v12" transform="rotate(${a} 50 50)"/>`).join('')}</g>` + C(50, 50, 28, O)],
  lua: [100, D('M62 8A44 44 0 1 0 92 66 36 36 0 0 1 62 8z', '#ffe9a8')],
  poste: [230, R(46, 42, 8, 180, K) + R(32, 218, 36, 10, K) + D('M26 12h48l-8 32H34z', O) + D('M20 12L50 0l30 12z', K) + R(32, 42, 36, 6, K)],
  noturna: [100, R(4, 4, 92, 92, B) + R(12, 12, 76, 76, '#27305f') + D('M60 24A22 22 0 1 0 76 56 18 18 0 0 1 60 24z', '#ffe9a8') + '<path d="M24 26v.1M34 70v.1M80 30v.1M26 50v.1" stroke="#ffe9a8"/>' + D('M50 12v76')],
  quadro: [80, R(4, 4, 92, 72, M) + R(12, 12, 76, 56, '#bfe3ff') + D('M12 68l24-30 16 16 14-12 22 26z', G) + C(70, 26, 7, O)],
  janela: [100, R(4, 4, 92, 92, B) + R(12, 12, 35, 35, '#9fd4ee') + R(53, 12, 35, 35, '#9fd4ee') + R(12, 53, 35, 35, '#9fd4ee') + R(53, 53, 35, 35, '#9fd4ee')],
  corda: [60, R(6, 12, 8, 42, O) + R(86, 12, 8, 42, O) + '<path d="M10 18q40 34 80 0" stroke="#15131c" stroke-width="9" fill="none"/><path d="M10 18q40 34 80 0" stroke="#d8472b" stroke-width="4" fill="none"/>' + C(10, 10, 6, O) + C(90, 10, 6, O)],
  cama: [70, R(4, 6, 10, 60, M) + R(86, 30, 10, 36, M) + R(12, 34, 76, 22, B) + D('M36 34h52v22H36z', A) + R(15, 24, 22, 14, B, 6)],
  guardachuva: [110, D('M50 44v48q0 10-9 10t-9-9') + D('M4 48Q10 8 50 6q40 2 46 42-12-9-23 0-11-9-23 0-11-9-23 0-11-9-23 0z', V) + D('M27 48Q32 18 50 6q18 12 23 42-11-9-23 0-11-9-23 0z', LJ)],
  balanco: [110, D('M10 106L30 6h44l18 100M30 6h44M44 6v64M62 6v64') + R(38, 70, 30, 7, V)],
  portal: [120, R(2, 108, 96, 12, '#6f4796') + D('M8 108V50Q10 4 50 4t42 46v58H76V52Q74 22 50 22T24 52v56z', RX) + D('M24 108V52q2-30 26-30t26 30v56z', '#ffe9a8') + '<path d="M50 66q0-5 5-4 8 3 4 12-6 9-17 4-12-8-4-23 12-14 27-3" fill="none" stroke="#f0913a" class="respiro"/>' + D('M24 108l-12 12h76l-12-12z', '#fff3c9')],
  barraca: [120, D('M4 12h92l6 26q-10 12-20 0-10 12-20 0-12 12-24 0-10 12-20 0-10 12-20 0z', G) + D('M28 12l-8 26M50 12v26M72 12l8 26') + R(8, 74, 84, 40, M) + D('M12 42v32M88 42v32') + [26, 42, 58, 74].map((x, k) => C(x, 68, 8, [V, O, LJ, G][k])).join('')],
  holofote: [130, D('M50 60L30 126M50 60l20 66') + D('M22 20l44-14 14 40-44 16z', K) + D('M66 6l16-4 16 42-18 2z', O)],
};
// Fundos: só formas largas, que podem esticar em qualquer tela.
const FUNDO = {
  sala: '<path d="M60 0v400M180 0v400M300 0v400M420 0v400M540 0v400M660 0v400M780 0v400M900 0v400" class="listra"/><path d="M-9 366h1018v60H-9z" class="sombra"/>',
  azulejo: '<path d="M0 60h1000M0 130h1000M0 200h1000M0 270h1000M0 340h1000M100 0v400M200 0v400M300 0v400M400 0v400M500 0v400M600 0v400M700 0v400M800 0v400M900 0v400" class="fio"/>',
  loja: '<path d="M-9 0h1018v70H-9z" class="sombra"/><path d="M0 70h1000M250 70v330M500 70v330M750 70v330" class="traco"/><path d="M0 35h1000" class="fio"/>',
  rua: '<path d="M-9 410V190h70v-50h80v90h60v-120h90v150h80v-70h70v60h100v-110h80v130h70v-80h80v-60h90v110h70v-40h70v230z" class="sombra traco"/><path d="M90 170v12M110 170v12M220 150v12M245 150v12M220 190v12M590 190v12M565 190v12M795 190v12M830 190v12M795 225v12" class="luz"/><path d="M-9 410v-58h1018v58z" class="terra traco"/>',
  campo: '<path d="M-9 410V270q170-110 340-20t330-30 350 10v180z" class="morro traco"/><path d="M-9 410v-70q250-80 500-20t520-10v100z" class="terra traco"/>',
  mar: '<path d="M-9 410V220h1018v190z" class="agua traco"/><path d="M40 262q20-12 40 0t40 0M300 300q20-12 40 0t40 0M620 256q20-12 40 0t40 0M840 310q20-12 40 0t40 0M130 340q20-12 40 0t40 0M520 340q20-12 40 0t40 0" class="traco"/>',
  praia: '<path d="M-9 410V220h1018v190z" class="agua traco"/><path d="M40 252q20-12 40 0t40 0M300 270q20-12 40 0t40 0M620 250q20-12 40 0t40 0M840 274q20-12 40 0t40 0" class="traco"/><path d="M-9 410V318q240-34 520-8t500-10v110z" class="terra traco"/>',
  noite: '<path d="M80 60v.1M210 130v.1M330 50v.1M470 110v.1M610 60v.1M730 120v.1M860 70v.1M950 130v.1M30 140v.1M540 160v.1M400 170v.1" class="luz"/><path d="M-9 410V250h90v-60h80v90h90v-120h80v140h110v-80h80v60h100v-120h90v150h80v-60h90v-50h110v220z" class="sombra traco"/><path d="M105 215v10M130 215v10M105 245v10M290 185v10M315 185v10M290 215v10M645 175v10M680 175v10M645 205v10M775 205v10M805 205v10M900 325v10M930 325v10" class="luz"/>',
  pano: '<path d="M40 0v400M120 0v400M200 0v400M280 0v400M360 0v400M440 0v400M520 0v400M600 0v400M680 0v400M760 0v400M840 0v400M920 0v400" class="prega"/>',
};
const CENAS = {
  // rodada 1: renda
  holerite: ['sala', '#4f86a6', '#c98d55', 'holerite 8 14|relogioRua 50 8|sofa 91 17|quadro 29 9 13'],
  mercado: ['loja', '#d8c08a', '#d9b98a', 'prateleira 8 15|carrinho 50 15|prateleira 92 15'],
  lar: ['campo', '#7fc0dd', '#86b35c', 'casa 9 16|correio 50 9|arvore 92 15|nuvem 31 10 13|sol 68 8 11'],
  aeroporto: ['loja', '#6b8fc0', '#c7c2b5', 'destinos 9 16|aviao 50 18 13|mala 92 13'],
  festa: ['sala', '#a75f9b', '#d9a05c', 'baloes 8 14|bolo 50 14|presente 91 14|baloes 30 9', 'confete'],
  cozinha: ['azulejo', '#d99a5b', '#b9784a', 'geladeira 8 14|fogao 50 12|jantar 91 18|relogio 70 7 13'],
  caixa: ['loja', '#6d7f9c', '#c3b299', 'cofrinho 8 14|caixa24 50 12|presente 92 13'],
  // rodada 2: gastos
  investigacao: ['sala', '#6a6f86', '#8d6a4a', 'arquivo 8 12|investigacao 50 20 8|luminaria 92 12|relogio 71 7 13'],
  sofa: ['sala', '#5b7fa8', '#a9713f', 'luminaria 6 11|tv 50 17|sofa 90 18|pipoca 33 8|quadro 70 9 12'],
  garagem: ['loja', '#8a8f9c', '#8d8a86', 'carro 10 18|pneus 50 11|caixas 92 14|relogio 70 7 14'],
  lanchonete: ['azulejo', '#6f93b5', '#b5633c', 'lanchonete 9 17|coxinha 50 13|copo 92 10'],
  entregas: ['campo', '#8ec3cf', '#8fae66', 'caixas 9 16|correio 50 10|casa 91 17|nuvem 30 10 15|sol 70 9 13'],
  praca: ['rua', '#e2a35d', '#b9a58c', 'relogioRua 8 9|bancoPraca 50 17|arvore 91 15|nuvem 70 10 16'],
  balanca: ['sala', '#7a6a9c', '#c08a52', 'moedas 8 14|balanca 50 16|sacolas 92 14'],
  natal: ['sala', '#9a4b4b', '#a9713f', 'natal 8 15|sofa 50 18|presente 92 14|noturna 30 10 11|calendario 70 8 12', 'neve'],
  // rodada 3: reserva
  ampulheta: ['sala', '#5f6fae', '#a88357', 'cofrinho 8 14|ampulheta 50 12|carrilhao 92 11|calendario 30 8 12|quadro 70 9 13'],
  aula: ['sala', '#6fa06a', '#c99a5d', 'calculadora 8 13|lousa 50 21 1|mochila 92 13|estante 31 10|relogio 70 7 12'],
  emergencia: ['azulejo', '#b9c9cf', '#8f9aa1', 'maleta 8 15|quebreVidro 50 12|bancoPraca 90 17|relogio 31 7 14'],
  jardim: ['campo', '#86c6e0', '#7fae55', 'regador 9 15|moedeira 50 12|cofrinho 91 15|sol 30 9 11|nuvem 70 10 13', 'folhas'],
  demissao: ['sala', '#7f8fa3', '#9a8266', 'arquivo 8 12|caixaPertences 50 15|mesa 91 18|janela 70 10 11'],
  cofre: ['loja', '#54708a', '#b7a184', 'moedas 8 14|cofre 50 15|carrilhao 92 11'],
  canteiro: ['campo', '#a3d0b4', '#8a6a45', 'broto 8 12|broto 50 10|moedeira 92 13|regador 32 9|sol 70 9 11', 'folhas'],
  // rodada 4: dívidas
  boletos: ['sala', '#8b6f9c', '#a77b50', 'calculadora 8 13|boletos 50 14|arquivo 92 12'],
  emdia: ['sala', '#7f9ec4', '#b58a5c', 'luminaria 6 11|jantar 50 22|geladeira 92 13|quadro 30 9 13|relogio 70 7 13'],
  vitrine: ['loja', '#6f5f94', '#cdb892', 'geladeira 8 12|tv 50 16|sacolas 91 15'],
  iceberg: ['mar', '#8fcbe0', '#5aa0bd', 'barco 9 14 2|iceberg 50 14|barco 92 10 3|nuvem 30 11 13|nuvem 72 9 14'],
  academia: ['sala', '#4a5f7d', '#6b6b73', 'boletos 9 14|haltere 50 17|boletos 91 14|relogio 70 7 13'],
  onibus: ['rua', '#9fb6dd', '#9b968f', 'relogioRua 6 9|onibus 50 23|poste 93 8|nuvem 72 10 17'],
  praia: ['praia', '#7fd0e6', '#ead19a', 'guardasol 8 15|mala 50 12|cofrinho 91 14|nuvem 30 11 17|sol 70 10 17'],
  trem: ['campo', '#e8b169', '#a98a5c', 'relogioRua 8 10|trem 50 27|arvore 93 13|nuvem 29 10 15|nuvem 72 9 17'],
  neve: ['campo', '#a9c9e6', '#e9eef2', 'montanha 10 18|bolaNeve 50 15|boneco 92 12|nuvem 30 10 13|nuvem 70 10 12', 'neve'],
  // rodada 5: futuro
  golpe: ['noite', '#3a4474', '#6d6a86', 'anzol 8 14|telefone 50 11|banco 91 17|lua 30 7 17', 'brilho'],
  alvo: ['campo', '#f0b56a', '#7ea656', 'montanha 9 18|alvo 50 13|bandeira 91 15|sol 30 9 10|nuvem 70 10 13'],
  biblioteca: ['sala', '#7a5c48', '#8f6238', 'estante 8 14|mesa 50 17|estante 92 14'],
  circo: ['campo', '#f2c36b', '#c98a4c', 'tenda 9 18|cartola 50 13|tenda 91 18|baloes 31 8|nota 70 9 11', 'confete'],
  cassino: ['pano', '#7a2f52', '#5b3a3a', 'niquel 8 14|dados 50 15|niquel 92 14|cartola 31 8|moedas 70 9', 'brilho'],
  shopping: ['loja', '#d58aa5', '#d8c5a8', 'cavalete 8 12|manequim 50 9|sacolas 91 15'],
  quintal: ['campo', '#f2b880', '#86b35c', 'arvore 8 16|balanco 50 14|casa 92 17|nuvem 30 10 14|sol 70 8 13', 'folhas'],
  relogios: ['sala', '#5c6b8c', '#a07a55', 'carrilhao 8 11|carrinho 50 14|carrilhao 92 11|relogio 30 8 13|relogio 70 8 13'],
  chuva: ['rua', '#7d93b5', '#7c8290', 'caixas 8 15|guardachuva 50 14|poste 94 7|nuvem 30 13 16|nuvem 71 11 17', 'chuva'],
  quarto: ['sala', '#4a5590', '#6b5a7d', 'cama 10 21|cofrinho 50 14|luminaria 93 10|noturna 30 12 10', 'brilho'],
  futuro: ['noite', '#4a3a86', '#5d4f8f', 'telefone 8 12|portal 50 15|correio 92 12|lua 30 8 17', 'brilho'],
  feira: ['rua', '#f0b469', '#c79f72', 'barraca 9 17|cavalete 50 11|barraca 91 17|nuvem 70 10 17'],
  cadeado: ['sala', '#6a6f9a', '#98805f', 'cofre 9 16|cadeado 50 12|ampulheta 92 12|nota 30 9 11|relogio 70 7 12'],
  cinema: ['pano', '#4b3f78', '#6a4a44', 'sofa 10 19|pipoca 50 12|luminaria 93 11', 'brilho'],
  // De Olho no Bolso
  cartaz: ['loja', '#e0a04f', '#cbb491', 'biscoito 8 13|promocao 50 13|biscoito 92 13'],
  churrasco: ['campo', '#8ccbe0', '#7fae55', 'arvore 8 17|churrasqueira 50 12|copo 92 10|sol 30 11 10|nuvem 70 11 13', 'folhas'],
  piscina: ['praia', '#7cc9df', '#ead19a', 'guardasol 8 15|flamingo 50 16|gelo 92 12|nuvem 30 11 13|sol 70 11 10'],
  jacare: ['sala', '#c87f68', '#9c6f4c', 'luminaria 6 10|jacare 50 22|cavalete 93 11|quadro 30 10 12|janela 70 10 11'],
  oficina: ['loja', '#6f8c98', '#8d8a86', 'pneus 8 12|elevador 50 19|ferramentas 92 13 9'],
  redacao: ['sala', '#4f7f9c', '#9a7a5c', 'arquivo 7 12|redacao 50 18|cafe 93 10|relogio 30 10 11|janela 70 10 8'],
  // fora das rodadas
  ventania: ['campo', '#9cc7d8', '#8fae66', 'arvore 8 15|placas 50 11|cofrinho 91 17|vento 30 10 17|vento 69 9 14', 'folhas'],
  caderno: ['sala', '#d58f4c', '#a9713f', 'caderno 8 13|pote 50 11|cofrinho 91 16|relogio 30 8 13|quadro 70 9 13'],
  conversa: ['sala', '#6f9c86', '#b07b4a', 'sofa 10 18|cafe 50 11|sofa 90 18'],
  cantina: ['azulejo', '#7f93b0', '#9c6a44', 'lanchonete 8 16|copo 50 8|lanchonete 92 16'],
  esquina: ['rua', '#e2a35d', '#b9a58c', 'casa 10 15|poste 50 7|arvore 88 14'],
  entrada: ['noite', '#1b5f7c', '#0f3344', 'arvore 2 10|lua 50 7 30|arvore 98 10', 'brilho'],
};
// Cada peça ganha um movimento próprio, curto e lento. O que não está aqui fica parado.
const VIDA = {flamingo:'boia', churrasqueira:'respira', jacare:'respira', baloes:'flutua', nuvem:'passa', barco:'balanca', iceberg:'boia', aviao:'voa', paraquedas:'balanca', trem:'anda', onibus:'motor', carro:'motor', bandeira:'balanca', arvore:'vento', broto:'vento', moedeira:'vento', vento:'voa',
  nota:'voa', balanco:'balanca', telefone:'toca', portal:'respira', cofrinho:'respira', lua:'flutua', seta:'flutua', bolaNeve:'respira', guardasol:'vento', holofote:'varre'};
function peca(t, i, centro) {
  const [nome, x, l, y = 0] = t.split(' '), [h, des] = PECAS[nome];
  return `<div class="peca ${centro ? 'centro' : PAREDE.includes(nome) ? 'parede' : ''}" style="--x:${x}%;--l:${l}rem;--lc:${Math.min(11.5, 1150 / h)}rem;--y:${y}rem;--i:${i}">${+y < 1 && !['iceberg', 'barco'].includes(nome) ? '<i class="chaozinho"></i>' : ''}<svg class="${VIDA[nome] ? 'v-' + VIDA[nome] : ''}" viewBox="-3 -3 106 ${h + 6}">${des}</svg></div>`;
}
const NO_FUNDO = ['nuvem', 'lua', 'sol', 'quadro', 'janela', 'noturna', 'relogio', 'calendario', 'vento']; // atrás das cabeças, só o que se lê sem esforço
const PAREDE = ['quadro', 'janela', 'noturna', 'relogio', 'calendario']; // coisas de parede: saem quando o painel as cortaria
// A segunda peça é a que conta a história da pergunta: fica no meio, no vão entre as poltronas.
const plantar = ps => [ps.slice(0, 3), ps.slice(3).filter(t => NO_FUNDO.includes(t.split(' ')[0]))];
const AR = {chuva:26, neve:22, folhas:9, brilho:12, confete:16};
// Três profundidades, como no wagerfield/parallax: fundo quase parado, meio devagar, frente mais solta.
function desenharCena(c, nome) {
  const [frente, fundo] = plantar(c[3].split('|')), n = document.createElement('div'); n.className = 'quadro-cena'; n.dataset.id = nome; n.style.setProperty('--cor', c[1]); n.style.setProperty('--piso-cor', c[2]);
  n.innerHTML = `<div class="camada" style="--p:.25"><svg viewBox="0 0 1000 400" preserveAspectRatio="none" class="base">${FUNDO[c[0]]}</svg></div>
    <div class="camada longe" style="--p:.6">${fundo.map((t, i) => peca(t, i)).join('')}</div><div class="camada perto" style="--p:1">${frente.map((t, i) => peca(t, i, i === 1)).join('')}</div>
    ${c[4] ? `<div class="ar ${c[4]}">${Array.from({length:AR[c[4]]}, (_, i) => `<i style="left:${(i * 61.8) % 100}%;--a:${(i * 37) % 100 / 100};--i:${i}"></i>`).join('')}</div>` : ''}<div class="luz-cena"></div>`;
  return n;
}
// Troca a cena no ar com um travelling: a nova entra deslizando e a anterior sai.
function levarCena(id, n) {
  document.body.dataset.cena = id; $('#cenario').style.setProperty('--chao', CENAS[id]?.[2] || '#e2a45c');
  const velhas = [...$('#cena').children]; $('#cena').append(n);
  if (!velhas.length) return;
  n.classList.add('chega'); velhas.forEach(v => { v.classList.remove('chega'); v.classList.add('vai'); }); setTimeout(() => velhas.forEach(v => v.remove()), calmo.matches ? 0 : 1300);
}
