// Cenário do Plantão: um para cada pergunta, com câmera que desliza, luz de estúdio e equipe de filmagem.
// O estúdio aparece nas notícias e no encerramento. O céu das janelas anoitece a cada rodada.
const CEUS = [['#ffd9a0', '#e9865a'], ['#9fd9f0', '#5d9bb8'], ['#ffe08a', '#d99a4a'], ['#f6a08a', '#a85a78'], ['#3a4474', '#20274a']];
const estudio = i => { const [ceu, predio] = CEUS[i % 5]; return `<svg viewBox="0 0 1000 400" preserveAspectRatio="none" class="base"><path d="M-5-5h1010v410H-5z" fill="#1d6f86"/><path d="M-5 50h123v360H-5zM882 50h123v360H882z" fill="#175a70"/>
 <path d="M14 70h86v150H14zM900 70h86v150h-86z" fill="${ceu}"/><g fill="${predio}"><path d="M15 219v-52h17v-28h18v42h13v-60h18v38h18v60z"/><path d="M901 219v-40h18v-46h15v30h17v-52h13v64h21v44z"/></g>
 <path d="M57 70v150M14 145h86M943 70v150M900 145h86" fill="none"/><path d="M126 150h748v260H126z" fill="#14506a"/></svg>`; };

// Equipe de filmagem: um de costas, em primeiro plano; outro de perfil, com a câmera no ombro. Eles acompanham o lado para onde a turma corre.
const svgOp = (classe, caixa, h) => `<svg class="op ${classe}" viewBox="${caixa}" stroke="#15131c" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${h}</svg>`;
$('.telao').insertAdjacentHTML('beforeend', `<div id="equipe" aria-hidden="true">
 ${svgOp('esq', '0 0 190 170', `<path d="M128 104l-24 70M130 104l2 70M132 104l34 70" fill="none" stroke-width="7"/><rect x="117" y="92" width="26" height="16" rx="4" fill="#4d4957"/>
   <g class="mira"><g class="olhar"><rect x="92" y="52" width="66" height="44" rx="8" fill="#2b2933"/><rect x="158" y="58" width="16" height="32" rx="4" fill="#4d4957"/><rect x="173" y="55" width="9" height="38" rx="4" fill="#7fb9dd"/><rect x="104" y="40" width="34" height="12" rx="4" fill="#4d4957"/><path d="M92 62H78v22h14" fill="#4d4957"/><rect x="102" y="62" width="30" height="20" rx="3" fill="#7be6d3"/><circle class="rec" cx="147" cy="63" r="4.5" fill="#ff5040" stroke-width="2"/></g></g>
   <g class="respira"><path d="M4 174v-34q2-34 38-34t38 34v34z" fill="#1f4668"/><path d="M42 106v68M18 128q24 10 48 0" fill="none" stroke-width="3" stroke="#15304a"/><path d="M72 128q26 4 34-30" fill="none" stroke-width="18"/><path d="M72 128q26 4 34-30" fill="none" stroke="#1f4668" stroke-width="11"/>
   <path d="M31 96h22v14H31z" fill="#8a5a38"/><circle cx="42" cy="76" r="25" fill="#2a1b16"/><path d="M16 66q4-22 26-22t26 22q-26 9-52 0z" fill="#d8472b"/><path d="M66 60l14 5-13 6z" fill="#b5361d"/><path d="M17 76q0-34 25-34t25 34" fill="none" stroke-width="5"/><rect x="11" y="70" width="12" height="20" rx="5" fill="#37343f"/><rect x="61" y="70" width="12" height="20" rx="5" fill="#37343f"/></g>`)}
 ${svgOp('dir', '0 0 150 170', `<g class="respira"><path d="M74 174v-38q0-32 30-32t34 32v38z" fill="#b5361d"/><path d="M86 112l16 62M122 112l-10 62" fill="none" stroke="#7d2010" stroke-width="5"/><rect x="92" y="92" width="22" height="18" fill="#f0c39a"/>
   <path d="M82 72q0-26 24-26t24 26-22 28q-18 0-22-14l-8-4z" fill="#f0c39a"/><path d="M84 60q4-22 26-20t24 30q0 18-12 22 2-16-6-22-18 2-32-10z" fill="#8a4b22"/><circle cx="118" cy="76" r="7" fill="#37343f"/><path d="M118 69q-2-24-20-25" fill="none"/><path d="M90 88q5 3 10 0" fill="none"/></g>
   <g class="mira"><g class="olhar"><rect x="22" y="48" width="66" height="36" rx="7" fill="#2b2933"/><rect x="8" y="53" width="15" height="26" rx="4" fill="#4d4957"/><rect x="1" y="50" width="8" height="32" rx="4" fill="#7fb9dd"/><path d="M36 48V36h32v12" fill="none" stroke-width="5"/><rect x="72" y="62" width="18" height="12" rx="3" fill="#4d4957"/><circle class="rec" cx="33" cy="58" r="4" fill="#ff5040" stroke-width="2"/></g></g>
   <path d="M128 130q-40 26-66-38" fill="none" stroke-width="18"/><path d="M128 130q-40 26-66-38" fill="none" stroke="#b5361d" stroke-width="11"/><circle cx="62" cy="90" r="8" fill="#f0c39a"/>`)}</div>`);
$('#cenario').innerHTML = `<div id="cena"></div><svg class="trelica" viewBox="0 0 1000 24" preserveAspectRatio="none"><path d="M-5 3h1010M-5 20h1010" stroke-width="5"/><path d="M0 20${'l20-17 20 17'.repeat(25)}" stroke-width="2.5"/></svg>
 <i class="facho a"></i><i class="facho b"></i>${['a', 'b'].map(l => `<svg class="refletor ${l}" viewBox="0 0 40 44"><path d="M20 0v10M8 10h24l5 24H3z" fill="#37343f" stroke="#15131c" stroke-width="4"/><ellipse cx="20" cy="35" rx="17" ry="5" fill="#ffe9a8" stroke="#15131c" stroke-width="3"/></svg>`).join('')}<div class="chao-tv"></div><div class="bancos"></div>`;
// A bancada do telejornal: no monitor, o assunto da rodada.
const TEMA = ['moedas 86 8 14.8', 'sacolas 86 8 14.8', 'cofrinho 86 8 14.8', 'boletos 86 6.5 14.8', 'alvo 86 6.5 14.8'];
let cenaNoAr = null;
function montarCenario() {
  const id = e.fase === 'lobby' ? 'entrada' : e.cena || {conversa:'conversa', mesas:'cantina', missao:'cantina'}[e.fase] || 'estudio' + (e.fase === 'noticia' ? 'n' : '') + (e.fase === 'fim' ? 4 : (e.indice || 1) - 1);
  mirar();
  if (id === cenaNoAr) return; cenaNoAr = id;
  const c = CENAS[id]; let n;
  if (c) n = desenharCena(c, id); else { n = document.createElement('div'); n.className = 'quadro-cena'; n.innerHTML = `<div class="camada" style="--p:.25">${estudio(+id.slice(-1))}</div>${e.fase === 'noticia' ? `<div class="camada perto bancada" style="--p:1">${peca('bancada 86 23', 0)}${peca(TEMA[((e.indice || 1) - 1) % 5], 1)}</div>` : ''}${e.fase === 'fim' ? `<div class="ar confete">${Array.from({length:22}, (_, i) => `<i style="left:${(i * 61.8) % 100}%;--a:${(i * 37) % 100 / 100};--i:${i}"></i>`).join('')}</div>` : ''}<div class="luz-cena"></div>`; }
  levarCena(id, n);
}
// As câmeras e os refletores acompanham: o lado com mais heróis e, no resultado, a plataforma certa.
function mirar() {
  const t = e.turma || [], a = t.filter(v => v.lado === 0).length, b = t.filter(v => v.lado === 1).length;
  const alvo = e.fase === 'resultado' && e.certa != null ? (e.certa ? 1 : -1) : a === b ? 0 : b > a ? .6 : -.6;
  $('.telao').style.setProperty('--alvo', alvo);
}
