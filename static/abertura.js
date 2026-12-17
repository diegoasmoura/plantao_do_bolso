// Abertura do programa: três tomadas curtas no mesmo desenho dos cenários, contagem e título. Toca uma vez por aba; clique ou Esc pula.
// A página define antes: programa.vinheta = {titulo:[linha, linha], tomadas:[{cena, texto, dura, voam, modo, correm, volta, persegue, surge}], saldo, rodape}.
let vinhetaNoAr = null;
const ELENCO_FIM = [9, 12, 21, 30, 41];
const solta = (nome, estilo, classe) => `<svg class="${classe}" style="${estilo}" viewBox="-3 -3 106 ${PECAS[nome][0] + 6}">${PECAS[nome][1]}</svg>`;
function tomada(t, ini) {
  const q = desenharCena(CENAS[t.cena], t.cena); q.classList.add('tomada'); if (t.volta) q.classList.add('recua'); q.style.setProperty('--ini', ini + 's'); q.style.setProperty('--dura', t.dura + 's'); q.style.setProperty('--piso-cor', CENAS[t.cena][2]);
  // Os heróis são bustos: correm atrás da mureta, que esconde a base.
  q.insertAdjacentHTML('beforeend', `${t.surge ? solta(t.surge, '', 'surge') : ''}
    ${t.correm ? `<div class="corrida ${t.volta ? 'volta' : ''}">${t.correm.map((h, k) => `<span style="--k:${k}">${avatar({heroi:h, nome:''}, {vivo:true, humor:t.volta ? 'derrota' : ''})}</span>`).join('')}${t.persegue ? solta(t.persegue, '', 'persegue') : ''}</div>` : ''}<div class="piso"></div>
    ${(t.voam || []).map((n, k) => solta(n, `--k:${k}`, 'voa ' + t.modo)).join('')}
    <p class="tarja-ab"><span>${t.texto}</span></p>`);
  return q;
}
function tocarVinheta() {
  if (vinhetaNoAr || !programa.vinheta) return;
  const v = programa.vinheta, d = document.createElement('div'), t0 = v.tomadas.reduce((s, t) => s + t.dura, 0);
  d.id = 'vinheta'; d.setAttribute('role', 'img'); d.setAttribute('aria-label', `Abertura: ${v.titulo.join(' ')}`);
  let ini = 0; for (const t of v.tomadas) { d.append(tomada(t, ini)); ini += t.dura; }
  d.insertAdjacentHTML('beforeend', `<section class="contagem" style="--ini:${t0}s"><em>${v.rotulo || 'Saldo'}</em>${v.saldo.map((n, k) => `<b style="--k:${k}">${n}</b>`).join('')}</section>
    <section class="titulo-ab" style="--ini:${t0 + 1.8}s"><i class="raio-luz a"></i><i class="raio-luz b"></i>${solta('moeda', '', 'moedona')}
      <div class="elenco-ab">${ELENCO_FIM.map((h, i) => `<span style="--i:${i}">${avatar({heroi:h, nome:''}, {vivo:true, humor:'vitoria'})}</span>`).join('')}</div>
      <h1>${v.titulo.map((t, i) => `<span style="--i:${i}">${t}</span>`).join('')}</h1><em>${v.rodape}</em>${solta('nota', '', 'ultima')}</section><button class="pular">Pular</button>`);
  document.body.append(d); vinhetaNoAr = d;
  const fim = () => { if (vinhetaNoAr !== d) return; vinhetaNoAr = null; d.classList.add('sai'); setTimeout(() => d.remove(), 700); };
  d.onclick = fim; setTimeout(fim, (t0 + 1.8 + 4.4) * 1000);
}
addEventListener('keydown', ev => { if (ev.key === 'Escape') vinhetaNoAr?.click(); });
function abrirComVinheta() {
  if (calmo.matches || sessionStorage.getItem('vinheta') === programa.ws) return;
  sessionStorage.setItem('vinheta', programa.ws);
  const pano = document.createElement('div'); pano.id = 'pano'; document.body.append(pano);
  const ids = [...new Set([...ELENCO_FIM, ...programa.vinheta.tomadas.flatMap(t => t.correm || [])])];
  const prontas = Promise.all(ids.map(h => { const i = new Image(); i.src = `/static/herois/${h}-foto.webp`; return i.decode().catch(() => {}); }));
  const estado = new Promise(r => { const t = setInterval(() => { if (e) { clearInterval(t); r(); } }, 50); });
  // Telão reaberto no meio do programa não repete a abertura.
  Promise.race([Promise.all([prontas, estado]), new Promise(r => setTimeout(r, 3000))]).then(() => { if (!e || e.fase === 'lobby') tocarVinheta(); pano.remove(); });
}
