const $ = s => document.querySelector(s);
const reais = v => v.toLocaleString('pt-BR', {style:'currency', currency:'BRL', maximumFractionDigits:0});
const pct = v => (v > 0 ? '+' : '') + v.toLocaleString('pt-BR', {maximumFractionDigits:1}) + '%';
const sinal = v => v < 0 ? 'cai' : 'sobe';

// Os desenhos ficam em static/herois: uma foto parada e tiras de 12 quadros por humor.
const FUNDOS = ['#bfe3ff','#ffd9a8','#d7f5c6','#ffc9de','#fff0a3','#cfd4ff','#ffc4b8','#b9f0e6'];
function avatar(p, {humor = '', vivo = false} = {}) {
  const arq = `/static/herois/${p.heroi}-${vivo ? humor || 'base' : 'foto'}.webp`;
  return `<div class="avatar ${vivo ? 'vivo' : ''} ${humor}" style="--fundo:${FUNDOS[(p.heroi * 3 + (p.heroi >> 3)) % 8]}" role="img" aria-label="${p.nome}">${vivo ? `<i><u style="background-image:url(${arq})"></u></i>` : `<i style="background-image:url(${arq})"></i>`}</div>`;
}

let fimLocal = null;
function marcarTempo(e) { fimLocal = e.restante == null ? null : performance.now() + e.restante * 1000; }
setInterval(() => {
  const el = $('#tempo'); if (!el) return;
  const s = fimLocal == null ? null : Math.max(0, Math.ceil((fimLocal - performance.now()) / 1000));
  el.textContent = s ?? ''; el.hidden = s == null; el.classList.toggle('urgente', s != null && s <= 10);
}, 200);

// Conexão que se refaz sozinha: Wi-Fi caiu, celular bloqueou a tela, navegador foi para o fundo...
function conectar(caminho, aoReceber) {
  let ws, parar = false, vivo = 0, espera;
  const abrir = () => {
    clearTimeout(espera);
    if (parar) return;
    const este = ws = new WebSocket((location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + caminho());
    este.onmessage = m => {
      if (este !== ws) return;
      vivo = performance.now(); document.body.classList.remove('offline');
      const d = JSON.parse(m.data.replaceAll('R$ ', 'R$\u00a0')); if (d.tipo !== 'oi') aoReceber(d);
    };
    este.onclose = ev => {
      if (este === ws && !parar && ev.code === 4403) return location.replace('/?encerrada=1'); // telão de uma sala que acabou
      if (este !== ws || parar || ev.code >= 4400) return;
      document.body.classList.add('offline'); espera = setTimeout(abrir, 1500);
    };
  };
  // Ao voltar para a página, a conexão pode parecer aberta e estar morta: pergunta, e sem resposta refaz.
  const acordar = () => {
    if (parar || document.hidden || ws.readyState === 0) return;
    if (ws.readyState > 1) { if (document.body.classList.contains('offline')) abrir(); return; }
    const desde = performance.now(), este = ws;
    este.send('{"acao":"oi"}');
    setTimeout(() => { if (este === ws && vivo < desde) { document.body.classList.add('offline'); ws = null; este.close(); abrir(); } }, 1500);
  };
  document.addEventListener('visibilitychange', acordar);
  addEventListener('pageshow', ev => ev.persisted && acordar()); addEventListener('online', acordar);
  abrir();
  return { enviar: d => ws?.readyState === 1 && ws.send(JSON.stringify(d)), parar: () => { parar = true; ws.close(); } };
}

// Troca de tela com transição própria de cada fase (static/cena.css). Sem suporte, troca direto.
let cenaPendente = null; // a próxima cena; se chegar outra antes de pintar, vale a mais nova
function trocarCena(fase, numero, tom, pintar) {
  const espera = cenaPendente; cenaPendente = {fase, numero, tom, pintar};
  if (espera) return;
  const aplicar = () => { const {fase, numero, tom, pintar} = cenaPendente; cenaPendente = null; const b = document.body; b.dataset.fase = fase; b.dataset.tom = tom; b.style.setProperty('--n', numero || 0); pintar(); };
  if (!document.startViewTransition || document.hidden || !document.body.dataset.fase || matchMedia('(prefers-reduced-motion: reduce)').matches) return aplicar();
  document.documentElement.dataset.para = fase;
  const t = document.startViewTransition(aplicar);
  t.ready.catch(() => {}); t.finished.catch(() => {});
}

// Clique no QR do telão: abre em tela cheia, para quem está longe. Clique ou Esc fecha.
function fecharQR() { $('#qr-grande')?.remove(); }
addEventListener('keydown', ev => ev.key === 'Escape' && fecharQR());
addEventListener('click', ev => {
  if ($('#qr-grande')) return fecharQR();
  if (!ev.target.matches?.('img[src^="/qr.svg"]')) return;
  const d = document.createElement('div');
  d.id = 'qr-grande';
  d.style.cssText = 'position:fixed;inset:0;z-index:999;background:#fff;color:#000;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:1vh;cursor:zoom-out;font:700 5vh/1.2 Arial,sans-serif';
  d.innerHTML = `<img src="${ev.target.getAttribute('src')}&borda=4" alt="QR code para entrar" style="height:84vh;width:84vh"><span></span>`;
  document.body.append(d);
  fetch('/endereco?chave=' + encodeURIComponent(chave)).then(r => r.json()).then(x => { d.querySelector('span').textContent = `${x.url} · senha ${x.senha || ''}`; });
});
