/* apresentacao.js
   Motor das apresentações: mostra um passo de cada vez e cuida dos botões,
   do teclado, do gesto de arrastar no celular e do endereço (#12 abre a tela 12,
   #c3 abre o capítulo 3).

   monta() devolve { passos, capitulos }.
   Cada passo: { cap, titulo, palco (HTML), texto (HTML), conta (lista de linhas HTML, opcional),
                 apoio (texto, opcional), depois(palco) (opcional, devolve uma função de limpeza) }.
   Cada capítulo: { nome, inicio }. */
function Apresentacao(monta, opcoes) {
  'use strict';
  opcoes = opcoes || {};
  const $ = id => document.getElementById(id);
  let passos = [], capitulos = [], atual = 0, relogio = null, limpa = null;

  function carrega() {
    const r = monta();
    passos = r.passos; capitulos = r.capitulos;
    $('capitulos').innerHTML = '';
    capitulos.forEach((c, i) => {
      const b = document.createElement('button');
      b.innerHTML = `<b>${i + 1}</b>${c.nome}`;
      b.onclick = () => { para(); mostra(c.inicio); };
      $('capitulos').appendChild(b);
    });
  }

  function mostra(k) {
    if (limpa) { limpa(); limpa = null; }
    atual = Math.max(0, Math.min(passos.length - 1, k));
    const s = passos[atual];
    $('cap').textContent = s.cap;
    $('titulo').textContent = s.titulo;
    $('palco').innerHTML = s.palco;
    $('texto').innerHTML = s.texto;
    $('bloco-conta').style.display = s.conta ? '' : 'none';
    if (s.conta) {
      $('conta').innerHTML = s.conta.map(l => `<div class="linha">${l}</div>`).join('') +
        (s.apoio ? `<div class="apoio">${s.apoio}</div>` : '');
    }
    $('pos').textContent = `${atual + 1} de ${passos.length}`;
    $('barra').firstElementChild.style.width = ((atual + 1) / passos.length * 100) + '%';
    $('prev').disabled = atual === 0;
    $('next').disabled = atual === passos.length - 1;
    [...$('capitulos').children].forEach((b, i) => {
      const ativo = capitulos[i].nome === s.cap;
      b.classList.toggle('ativo', ativo);
      if (ativo && b.scrollIntoView) b.scrollIntoView({ block: 'nearest', inline: 'center' });
    });
    history.replaceState(null, '', '#' + (atual + 1));
    if (s.depois) limpa = s.depois($('palco')) || null;
    if (atual === passos.length - 1) para();
  }

  function para() { clearInterval(relogio); relogio = null; $('play').textContent = '▶ Passar sozinho'; }
  function toca() {
    if (relogio) { para(); return; }
    $('play').textContent = '❚❚ Pausar';
    relogio = setInterval(() => mostra(atual + 1), 2800);
  }

  function doEndereco() {
    const h = location.hash.slice(1);
    if (/^c\d+$/.test(h)) { const c = capitulos[parseInt(h.slice(1), 10) - 1]; return c ? c.inicio : 0; }
    return (parseInt(h, 10) || 1) - 1;
  }

  carrega();
  $('prev').onclick = () => { para(); mostra(atual - 1); };
  $('next').onclick = () => { para(); mostra(atual + 1); };
  $('play').onclick = toca;

  if (opcoes.formato && $('formato')) {
    const rotulo = () => { $('formato').textContent = SX.cfg.formato === 'decimal' ? 'Ver em frações' : 'Ver em decimais'; };
    $('formato').onclick = () => {
      SX.cfg.formato = SX.cfg.formato === 'decimal' ? 'fracao' : 'decimal';
      document.body.classList.toggle('decimal', SX.cfg.formato === 'decimal');
      rotulo(); carrega(); mostra(atual);
    };
    // ?formato=decimal no endereço já abre em decimais
    if (/[?&]formato=decimal/.test(location.search)) {
      SX.cfg.formato = 'decimal'; document.body.classList.add('decimal'); carrega();
    }
    rotulo();
  }

  document.addEventListener('keydown', e => {
    if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); para(); mostra(atual + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); para(); mostra(atual - 1); }
    if (e.key === 'Home') { para(); mostra(0); }
    if (e.key === 'End') { para(); mostra(passos.length - 1); }
  });

  // arrastar para o lado no celular
  let x0 = null, y0 = null;
  const area = $('palco');
  area.addEventListener('touchstart', e => {
    const rol = e.target.closest && e.target.closest('.rolagem');
    if (rol && rol.scrollWidth > rol.clientWidth) { x0 = null; return; }   // deixa a tabela rolar para o lado
    x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
  }, { passive: true });
  area.addEventListener('touchend', e => {
    if (x0 === null) return;
    const dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > 2 * Math.abs(dy)) { para(); mostra(atual + (dx < 0 ? 1 : -1)); }
  }, { passive: true });

  window.addEventListener('hashchange', () => { const k = doEndereco(); if (k !== atual) mostra(k); });
  mostra(doEndereco());
}
