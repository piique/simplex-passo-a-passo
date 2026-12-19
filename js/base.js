/* base.js
   Peças comuns às apresentações: frações exatas, os dados do problema,
   o enunciado, a tabela de dados e a tabela do simplex. */
(function () {
  'use strict';

  // ---------- frações exatas ----------
  function mdc(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a || 1; }
  function mmc(a, b) { return a / mdc(a, b) * b; }

  // 'fracao' mostra 2/3; 'decimal' mostra 0,6667 (como na calculadora)
  const cfg = { formato: 'fracao' };

  class F {
    constructor(n, d = 1) { if (d < 0) { n = -n; d = -d; } const g = mdc(n, d); this.n = n / g; this.d = d / g; }
    soma(o) { return new F(this.n * o.d + o.n * this.d, this.d * o.d); }
    sub(o) { return new F(this.n * o.d - o.n * this.d, this.d * o.d); }
    mul(o) { return new F(this.n * o.n, this.d * o.d); }
    div(o) { return new F(this.n * o.d, this.d * o.n); }
    abs() { return new F(Math.abs(this.n), this.d); }
    inv() { return new F(this.d, this.n); }
    lt(o) { return this.n * o.d < o.n * this.d; }
    get neg() { return this.n < 0; }
    get zero() { return this.n === 0; }
    get inteiro() { return this.d === 1; }
    fr() { const s = this.n < 0 ? '−' : ''; const a = Math.abs(this.n); return this.d === 1 ? s + a : s + a + '/' + this.d; }
    dec(casas = 4) {
      const p = Math.pow(10, casas), v = Math.round(this.n / this.d * p) / p;
      const t = Math.abs(v).toFixed(casas).replace(/0+$/, '').replace(/\.$/, '').replace('.', ',');
      return (v < 0 ? '−' : '') + t;
    }
    str() { return cfg.formato === 'decimal' ? this.dec() : this.fr(); }
  }

  // ---------- o problema (Prova 1) ----------
  const P = {
    servicos: ['Treinamento', 'Transcodificação', 'Inferência'],
    servicosMin: ['treinamento', 'transcodificação', 'inferência'],
    recursos: ['vCPU·hora', 'GB·hora'],
    A: [[2, 1, 3], [1, 2, 1]],   // consumo de cada recurso (linha) por lote de cada serviço (coluna)
    b: [10, 8],                  // disponível de cada recurso
    c: [3, 2, 4],                // receita por lote de cada serviço
  };
  const VARS = ['x1', 'x2', 'x3', 's1', 's2'];
  const NV = VARS.length;   // a coluna de índice NV é o b
  const ZR = P.A.length;    // índice da linha Z na tabela do simplex

  // ---------- pequenos utilitários de texto ----------
  const nome = v => (/^[a-z]\d$/.test(v) ? v[0] + '<sub>' + v.slice(1) + '</sub>' : v);
  const coluna = j => (j === NV ? 'b' : nome(VARS[j]));
  const num = n => (n < 0 ? '−' + (-n) : '' + n);
  const par = x => (x.neg ? '(' + x.str() + ')' : x.str());
  const chip = (cls, t) => `<span class="chip ${cls}">${t}</span>`;
  const lista = a => (a.length === 1 ? a[0] : a.slice(0, -1).join(', ') + ' e ' + a[a.length - 1]);
  const pre = l => `<pre>${l.join('\n')}</pre>`;
  const cartao = (titulo, corpo, cls = '') => `<div class="cartao ${cls}">${titulo ? `<h2>${titulo}</h2>` : ''}${corpo}</div>`;
  const pedido = (q, t) => `<div class="pedido"><span class="q">${q}: o que a prova pede</span>${t}</div>`;

  // ---------- enunciado, com trechos que podem ser destacados ----------
  function enunciado(on = [], compacto = false) {
    const m = (k, t) => `<span class="m ${on.includes(k) ? 'on' : ''}">${t}</span>`;
    return `<div class="enunciado ${compacto ? 'compacto' : ''} ${on.length ? 'marcando' : ''}">
      <p>Uma empresa de computação em nuvem opera um <i>cluster</i> cujos recursos diários disponíveis para um determinado perfil de clientes são limitados a ${m('b1', '10 milhares de vCPU·hora de processamento')} e ${m('b2', '8 milhares de GB·hora de memória')}. A equipe de engenharia deseja definir ${m('dec', 'quantos <i>lotes</i> de cada um dos três tipos de serviço abaixo deve aceitar por dia')}, de modo a ${m('obj', 'maximizar a receita diária')}.</p>
      <p>Três tipos de serviço podem ser aceitos pela empresa: ${m('v', 'o treinamento de redes neurais (x₁), a transcodificação de vídeo (x₂) e a inferência de modelos via API (x₃)')}, todos medidos em número de lotes por dia. ${m('col1', 'Cada lote de treinamento consome 2 milhares de vCPU·hora e 1 milhar de GB·hora e gera uma receita de 3 mil reais.')} ${m('col2', 'Cada lote de transcodificação consome 1 milhar de vCPU·hora e 2 milhares de GB·hora e gera uma receita de 2 mil reais.')} ${m('col3', 'Cada lote de inferência consome 3 milhares de vCPU·hora e 1 milhar de GB·hora e gera uma receita de 4 mil reais.')}</p>
      <p>Considere que ${m('dom', 'os lotes são divisíveis (variáveis contínuas) e que não é possível aceitar quantidades negativas de lotes')}. ${m('z', 'Seja Z a receita diária total, em milhares de reais.')}</p>
    </div>`;
  }

  // ---------- tabela de dados ----------
  // o.colunas: quais colunas de serviço já estão preenchidas; o.disp: a coluna "Disponível" está preenchida
  // o.hlCol (0, 1, 2 ou 'disp') e o.hlLin (0, 1 ou 'rec'): destaque; o.novo: o que acabou de entrar
  // o.regioes: pinta c, A e b; o.y: mostra y1 e y2 ao lado dos recursos
  function tabelaDados(o = {}) {
    const cheia = o.colunas || [true, true, true], disp = o.disp !== false;
    const cel = (v, visivel, cls) => `<td class="${cls} ${visivel ? '' : 'vazio'}">${visivel ? v : '0'}</td>`;
    let h = '<div class="rolagem"><table class="dados"><thead><tr><th></th>';
    P.servicos.forEach((s, j) => { h += `<th class="${o.hlCol === j ? 'hl' : ''}">${s}<br><span class="v">${nome(VARS[j])}</span></th>`; });
    h += `<th class="disp ${o.hlCol === 'disp' ? 'hl' : ''}">Disponível</th></tr></thead><tbody>`;
    P.recursos.forEach((r, i) => {
      h += `<tr><th class="${o.hlLin === i ? 'hl' : ''}">${r} <small>(milhares)</small>${o.y ? `<span class="y">→ y<sub>${i + 1}</sub></span>` : ''}</th>`;
      P.A[i].forEach((a, j) => {
        const cls = [o.hlCol === j || o.hlLin === i ? 'hl' : '', o.novo === j ? 'novo' : '', o.regioes ? 'rA' : ''].join(' ');
        h += cel(a, cheia[j], cls);
      });
      h += cel(P.b[i], disp, ['disp', o.hlCol === 'disp' || o.hlLin === i ? 'hl' : '', o.novo === 'disp' ? 'novo' : '', o.regioes ? 'rb' : ''].join(' '));
      h += '</tr>';
    });
    h += `<tr class="rec"><th class="${o.hlLin === 'rec' ? 'hl' : ''}">Receita <small>(mil reais)</small></th>`;
    P.c.forEach((v, j) => {
      const cls = [o.hlCol === j || o.hlLin === 'rec' ? 'hl' : '', o.novo === j ? 'novo' : '', o.regioes ? 'rc' : ''].join(' ');
      h += cel(v, cheia[j], cls);
    });
    return h + '<td class="sem disp"></td></tr></tbody></table></div>';
  }

  // ---------- modelo escrito linha por linha ----------
  // mostra as primeiras "ate" linhas; as "n" últimas linhas visíveis ganham destaque
  function modelo(linhas, ate = linhas.length, n = 0) {
    return '<div class="modelo">' + linhas.map((l, i) =>
      `<div class="lin ${i >= ate ? 'espera' : ''} ${i < ate && i >= ate - n ? 'novo' : ''}">${l || ' '}</div>`).join('') + '</div>';
  }

  // ---------- tabela do simplex ----------
  function tabelaInicial() {
    const m = P.A.length;
    const rows = P.A.map((lin, i) => [...lin, ...P.A.map((_, k) => (k === i ? 1 : 0)), P.b[i]]);
    rows.push([...P.c.map(v => -v), ...new Array(m + 1).fill(0)]);
    return { labels: [...VARS.slice(P.c.length), 'Z'], rows: rows.map(r => r.map(x => new F(x))) };
  }
  const copia = t => ({ labels: [...t.labels], rows: t.rows.map(r => [...r]) });

  // quem entra (mais negativo da linha Z), quem sai (menor razão) e as razões; null quando já é ótimo
  function escolhe(t) {
    const z = t.rows[ZR];
    let pc = -1;
    for (let c = 0; c < NV; c++) if (z[c].neg && (pc < 0 || z[c].lt(z[pc]))) pc = c;
    if (pc < 0) return null;
    const razoes = [];
    let pr = -1;
    for (let r = 0; r < ZR; r++) {
      const a = t.rows[r][pc];
      razoes[r] = a.n > 0 ? t.rows[r][NV].div(a) : null;
      if (razoes[r] && (pr < 0 || razoes[r].lt(razoes[pr]))) pr = r;
    }
    return { pc, pr, razoes };
  }
  function pivoteia(t, pr, pc) {
    const n = copia(t), piv = t.rows[pr][pc];
    n.labels[pr] = VARS[pc];
    n.rows[pr] = t.rows[pr].map(x => x.div(piv));
    t.rows.forEach((lin, r) => { if (r !== pr) n.rows[r] = lin.map((x, j) => x.sub(lin[pc].mul(n.rows[pr][j]))); });
    return n;
  }
  function tabelaFinal() {
    let t = tabelaInicial();
    for (let e = escolhe(t); e; e = escolhe(t)) t = pivoteia(t, e.pr, e.pc);
    return t;
  }

  // hl: {'linha,coluna': 'classes'}; o.colCls, o.rowCls, o.razoes, o.razaoCls,
  // o.labelHL (linha ou lista de linhas com o nome em destaque), o.semBase (sem a coluna Base)
  // células com valor null aparecem vazias (hachuradas)
  function tableau(t, hl = {}, o = {}) {
    const nomeHL = r => [].concat(o.labelHL === undefined ? [] : o.labelHL).includes(r);
    let h = '<div class="rolagem"><table class="tab"><thead><tr>' + (o.semBase ? '' : '<th class="base">Base</th>');
    VARS.forEach((v, c) => { h += `<th class="${(o.colCls || {})[c] || ''}">${nome(v)}</th>`; });
    h += '<th class="b">b</th>';
    if (o.razoes) h += '<th class="rz">b ÷ coluna que entra</th>';
    h += '</tr></thead><tbody>';
    t.rows.forEach((row, r) => {
      h += `<tr class="${r === ZR ? 'z' : ''} ${(o.rowCls || {})[r] || ''}">`;
      if (!o.semBase) h += `<th class="base ${nomeHL(r) ? 'novo' : ''}">${t.labels[r] ? nome(t.labels[r]) : ''}</th>`;
      row.forEach((x, c) => {
        const cls = [c === NV ? 'b' : '', (o.colCls || {})[c] || '', hl[r + ',' + c] || '', x === null ? 'vazio' : ''].join(' ');
        h += `<td class="${cls}">${x === null ? '' : x.str()}</td>`;
      });
      if (o.razoes) h += `<td class="rz ${(o.razaoCls || {})[r] || ''}">${o.razoes[r] || ''}</td>`;
      h += '</tr>';
    });
    return h + '</tbody></table></div>';
  }

  window.SX = { F, cfg, mdc, mmc, P, VARS, NV, ZR, nome, coluna, num, par, chip, lista, pre, cartao, pedido,
    enunciado, tabelaDados, modelo, tabelaInicial, copia, escolhe, pivoteia, tabelaFinal, tableau };
})();
