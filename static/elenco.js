// Conexão e seleção de herói do celular, comuns aos dois programas.
// A página define antes: tema, textos, canal {ws, token} e desenhar().
let e = null, herois = [], cursor = null, trocando = false;
const elenco = fetch('/herois').then(r => r.json()).then(l => { herois = l; });
// ?teste=1 permite abrir vários jogadores em abas do mesmo navegador
const parametros = new URLSearchParams(location.search);
let meuCodigo = '', novato = false; // código de volta; novato: acabou de ganhar um lugar
const guarda = parametros.has('teste') ? sessionStorage : localStorage;
const con = conectar(() => canal.ws + '?token=' + encodeURIComponent(guarda.getItem(canal.token) || '') + '&codigo=' + encodeURIComponent(parametros.get('s') || ''), async m => {
  await elenco;
  if (m.tipo === 'token') { guarda.setItem(canal.token, m.token); meuCodigo = m.codigo; novato ||= m.novo;
    // a senha não fica no endereço: daqui em diante quem garante o lugar é o token
    if (parametros.has('s')) { parametros.delete('s'); history.replaceState(null, '', location.pathname + (parametros.size ? '?' + parametros : '')); } }
  else if (m.tipo === 'senha') porta(m.errada);
  else if (m.tipo === 'ir') { if (location.pathname !== m.para && !parametros.has('fixo')) { con.parar(); location.replace(m.para + location.search); } }
  else if (m.tipo === 'erro') aviso(m.texto);
  else if (m.tipo === 'removido') { con.parar(); guarda.removeItem(canal.token); aviso(m.texto || 'Você saiu da sala.'); }
  else if (m.tipo === 'ocupados' || m.tipo === 'ocupado') {
    if (e?.fase !== 'lobby') return;
    e.ocupados = m.ocupados; marcarOcupados();
    if (m.tipo === 'ocupado' && $('#dica')) $('#dica').textContent = 'Alguém foi mais rápido! Escolha outro.';
  }
  else { if (m.eu.heroi !== e?.eu.heroi) trocando = false;
    const mudou = !e || e.fase !== m.fase || e.rodada !== m.rodada;
    e = m; marcarTempo(m);
    const pintar = () => { desenhar(); oferecerVolta(); };
    if (mudou) trocarCena(m.fase, m.numero || m.rodada, m.fato == null ? '' : m.fato ? 'fato' : 'boato', pintar);
    else if (!cenaPendente) pintar(); }
});
// No caderno, títulos e botões são escritos com as letras desenhadas do telão.
function letrar() {
  if (tema !== 'c') return;
  for (const el of document.querySelectorAll('.cel h1,.cel h2,.cel .botao,.cel .rotulo')) {
    const t = el.textContent.trim();
    if (!t || /\p{Extended_Pictographic}/u.test(t)) continue;
    const st = getComputedStyle(el), cap = parseFloat(st.fontSize) * .72, meio = st.textAlign === 'center', botao = el.matches('.botao');
    const d = escrever(t, 0, 0, {cap, peso: 17, cor: st.color, al: meio ? 'c' : 'e', larg: botao ? 0 : el.clientWidth, cabe: el.clientWidth});
    const L = d.w + 8, A = d.h + cap * .75;
    el.innerHTML = `<svg viewBox="${meio ? -L / 2 : -4} ${-cap * .45} ${L} ${A}" width="${L}" height="${A}" style="display:inline-block;vertical-align:middle;max-width:100%">${d.svg}</svg>`;
  }
}
// Porta da sala: quem chega digita a senha do telão, ou o código de volta para retomar o lugar em outro aparelho.
function porta(errada, volta = false) {
  $('#voltar')?.remove();
  $('#app').innerHTML = `<div class="centro"><form class="quadro cartao porta"><h1>${volta ? 'Voltar ao meu lugar' : 'Senha da sala'}</h1>
    <p id="ajuda">${volta ? 'Digite o código de volta que apareceu no seu celular.' : 'São os 4 números que aparecem no telão. Já estava jogando? Digite seu código de volta.'}</p>
    <input name="s" inputmode="numeric" autocomplete="off" maxlength="5" aria-labelledby="ajuda" aria-invalid="${errada}">
    ${errada ? '<p class="cai" role="alert">Esse número não confere. Tente de novo.</p>' : ''}<button class="botao larga">Entrar</button></form></div>`;
  letrar();
  const f = $('.porta'); f.s.focus();
  f.onsubmit = ev => { ev.preventDefault(); const v = f.s.value.trim(); if (!v) return; parametros.set('s', v); location.search = parametros; };
}
function oferecerVolta() {
  const cabe = novato && e.fase !== 'lobby' && e.fase !== 'final' && e.fase !== 'fim';
  if (!cabe) return $('#voltar')?.remove();
  if ($('#voltar')) return;
  $('#app').insertAdjacentHTML('afterend', `<button id="voltar" onclick="con.parar();porta(false,true)">Já estava jogando? Voltar ao meu lugar</button>`);
}
// Responder tem dois tempos: marcar e confirmar. A última linha da tela sempre diz o que falta.
const responder = (valor, confirmar = false) => { if (!e.eu.confirmou) con.enviar({acao:'responder', rodada:e.rodada, valor, confirmar}); };
const confirmacao = (nota = '') => e.eu.confirmou
  ? `<div class="feito" role="status"><b>Resposta confirmada</b><span>Não falta nada. Agora olhe para o telão.</span></div>`
  : `<div class="confirmar"><button class="botao larga" ${e.eu.resposta == null ? 'disabled' : ''} onclick="responder(e.eu.resposta,true)">${e.eu.resposta == null ? 'Escolha uma opção' : 'Confirmar resposta'}</button>
    <p role="status">${e.eu.resposta == null ? nota : 'Falta confirmar. Ainda dá para trocar.'}</p></div>`;
const codigoDeVolta = () => `<p class="codigo">Se trocar de celular, volte com o código <b>${meuCodigo}</b></p>`;
function aviso(t) { $('#app').innerHTML = `<div class="centro"><div class="quadro cartao centro"><h1>${t}</h1><button class="botao" onclick="location.reload()">Tentar de novo</button></div></div>`; }
// Tela de seleção: tocar mostra o lutador, "Escolher" garante a vaga.
function selecao() {
  setTimeout(() => { marcarOcupados(); mirar(cursor ?? herois.find(h => !e.ocupados.includes(h.heroi)).heroi); });
  return `<div class="quadro lutador"><span class="rotulo">${textos.rotulo}</span><div id="foto"></div><div class="ficha"><h1 id="lutador"></h1><p id="frase"></p><b id="dica" class="cai" role="status"></b></div></div>
    <div class="elenco">${herois.map(h => `<button id="h-${h.heroi}" aria-label="${h.nome}" onclick="mirar(${h.heroi})">${avatar(h)}</button>`).join('')}</div>
    <div class="acoes"><button class="botao claro" onclick="con.enviar({acao:'escolher'})">Surpresa</button>
    <button class="botao" id="escolher" onclick="con.enviar({acao:'escolher',heroi:cursor})">${textos.escolher}</button></div>`;
}
function mirar(n) {
  $('.elenco .mira')?.classList.remove('mira');
  cursor = n; $('#h-' + n).classList.add('mira');
  $('#foto').innerHTML = avatar(herois[n], {vivo:true}); $('#lutador').textContent = herois[n].nome;
  $('#frase').textContent = `“${herois[n].frase}”`; $('#dica').textContent = ''; marcarOcupados(); letrar();
}
function marcarOcupados() {
  if (!$('.elenco')) return;
  for (const h of herois) $('#h-' + h.heroi).classList.toggle('pego', e.ocupados.includes(h.heroi));
  const pego = cursor != null && e.ocupados.includes(cursor);
  $('#escolher').disabled = pego;
  if (pego) $('#dica').textContent = 'Este já foi escolhido';
}
