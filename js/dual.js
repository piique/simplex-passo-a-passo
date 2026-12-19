/* dual.js
   Apresentação 2: o problema dual, da ideia ao gráfico.
   Os textos e as posições do gráfico foram escritos para o problema da Prova 1 (SX.P). */
window.montaDual = function () {
  'use strict';
  const { F, P, VARS, NV, ZR, nome, chip, pre, cartao, pedido, tabelaDados, modelo, tabelaFinal, tableau } = SX;
  const passos = [], capitulos = [];
  const cap = n => { capitulos.push({ nome: n, inicio: passos.length }); return n; };
  let c;

  const PRIMAL = [
    'max Z = 3x₁ + 2x₂ + 4x₃',
    '',
    'sujeito a:',
    '  2x₁ +  x₂ + 3x₃ ≤ 10',
    '   x₁ + 2x₂ +  x₃ ≤  8',
    '',
    '  x₁, x₂, x₃ ≥ 0',
  ];
  const DUAL = [
    'Variáveis duais (preços, em mil reais):',
    '  y₁ = valor de 1 milhar de vCPU·hora',
    '  y₂ = valor de 1 milhar de GB·hora',
    '',
    'min W = 10y₁ + 8y₂',
    '',
    'sujeito a:',
    '  2y₁ +  y₂ ≥ 3   <span class="nota">treinamento</span>',
    '   y₁ + 2y₂ ≥ 2   <span class="nota">transcodificação</span>',
    '  3y₁ +  y₂ ≥ 4   <span class="nota">inferência</span>',
    '',
    '  y₁, y₂ ≥ 0',
  ];
  const montando = (o, ate, n) => cartao('Tabela de dados', tabelaDados(Object.assign({ y: true }, o))) + cartao('O problema dual', modelo(DUAL, ate, n));

  // =====================================================================
  // 1. A ideia
  // =====================================================================
  c = cap('A ideia');
  passos.push({ cap: c, titulo: 'O problema que já conhecemos',
    palco: cartao('Tabela de dados', tabelaDados()) + cartao('O problema original (primal)', modelo(PRIMAL)),
    texto: `<p>Uma empresa de nuvem decide quantos lotes de cada serviço aceitar por dia para ter a <b>maior receita</b>, sem gastar mais vCPU·hora e GB·hora do que tem.</p>
      <p>Esse é o problema original. Na teoria ele recebe o nome de <b>primal</b>.</p>
      <p>Ele responde: <b>quanto produzir</b> de cada coisa.</p>
      <p>A montagem dele está na <a href="simplex.html">apresentação do simplex</a>.</p>` });
  passos.push({ cap: c, titulo: 'Outra pergunta sobre os mesmos dados', palco: montando({ hlCol: 'disp' }, 3, 2),
    texto: `<p>Imagine que outra empresa quer <b>alugar toda a capacidade</b> do cluster: os 10 milhares de vCPU·hora e os 8 milhares de GB·hora.</p>
      <p>A pergunta muda de "quanto produzir" para "<b>quanto vale cada recurso</b>".</p>
      <p>As incógnitas agora são dois preços, um para cada recurso:</p>
      <ul><li>y<sub>1</sub>: preço de 1 milhar de vCPU·hora;</li><li>y<sub>2</sub>: preço de 1 milhar de GB·hora.</li></ul>
      <p class="concl">Uma variável dual para cada <b>recurso</b>, ou seja, para cada linha da tabela.</p>` });
  passos.push({ cap: c, titulo: 'O que quer quem aluga', palco: montando({ hlCol: 'disp' }, 5, 1),
    texto: `<p>Quem aluga quer <b>pagar o mínimo</b> pelo cluster inteiro.</p>
      <p>A conta do aluguel é quantidade vezes preço: 10 unidades de vCPU a y<sub>1</sub> cada, mais 8 unidades de memória a y<sub>2</sub> cada.</p>
      <p class="concl">A coluna "Disponível" virou a função objetivo, e o objetivo agora é de <b>mínimo</b>.</p>` });
  passos.push({ cap: c, titulo: 'O que exige quem é dono', palco: montando({ hlCol: 0 }, 8, 1),
    texto: `<p>A dona do cluster não aceita qualquer preço. Ela compara com o que ganharia usando os recursos.</p>
      <p>Um lote de <b>treinamento</b> gasta 2 de vCPU e 1 de memória e rende 3. Alugados, esses mesmos recursos rendem 2y<sub>1</sub> + 1y<sub>2</sub>.</p>
      <p>Só vale a pena alugar se isso for <b>pelo menos</b> 3:</p>
      <p class="formula">valor dos recursos de um lote ≥ receita do lote</p>` });
  passos.push({ cap: c, titulo: 'Uma exigência para cada serviço', palco: montando({ hlCol: 1 }, 9, 1),
    texto: `<p>O mesmo raciocínio vale para a <b>transcodificação</b>: um lote gasta 1 de vCPU e 2 de memória e rende 2.</p>
      <p>Os números da restrição descem pela coluna do x<sub>2</sub>, e a receita fica do lado direito.</p>` });
  passos.push({ cap: c, titulo: 'Uma exigência para cada serviço', palco: montando({ hlCol: 2 }, 12, 3),
    texto: `<p>E para a <b>inferência</b>: 3 de vCPU, 1 de memória, receita 4.</p>
      <p>Por fim, preço não pode ser negativo: y<sub>1</sub>, y<sub>2</sub> ≥ 0.</p>
      <p class="concl">Cada <b>serviço</b>, ou seja, cada coluna da tabela, virou uma restrição "≥".</p>` });
  passos.push({ cap: c, titulo: 'Por que se chama dual',
    palco: cartao('Dois problemas, a mesma tabela', `<div class="lado"><div><div class="rotulo">Primal: quantidades</div>${modelo(PRIMAL)}</div><div><div class="rotulo">Dual: preços</div>${modelo(DUAL.slice(4))}</div></div>`),
    texto: `<p>Os dois problemas são montados com os <b>mesmos números</b>. Um é o outro visto pelo lado contrário, por isso formam um par: o primal e o seu <b>dual</b>.</p>
      <ul><li>O primal escolhe <b>quantidades</b> para ganhar o máximo.</li><li>O dual escolhe <b>preços</b> para pagar o mínimo.</li></ul>
      <p class="concl">No ótimo, os dois chegam ao <b>mesmo valor</b>: Z* = W*. É o teorema da dualidade.</p>
      <p>Em português: a maior receita que a empresa consegue produzir é igual ao menor aluguel que ela aceitaria.</p>` });

  // =====================================================================
  // 2. Montagem (questão 2a)
  // =====================================================================
  c = cap('Montagem');
  passos.push({ cap: c, titulo: 'Questão 2a: a receita do dual', palco: montando({}, 12, 0),
    texto: `${pedido('Questão 2a', 'Obtenha o <b>problema dual</b> correspondente ao problema da Questão 1, nas formas <b>algébrica</b> e <b>matricial</b>.')}
      <p>Na prova não precisa contar a história do aluguel. Basta ler a tabela de dados em <b>colunas</b>:</p>
      <ol><li>Uma variável y para cada <b>recurso</b> (cada linha).</li><li>Objetivo de <b>min</b>, com os números da coluna "Disponível".</li><li>Uma restrição <b>≥</b> para cada <b>serviço</b> (cada coluna), com a receita do lado direito.</li><li>y ≥ 0.</li></ol>
      <p>Para conferir: os números da direita têm que ser os mesmos do Z do primal (3, 2 e 4).</p>` });
  passos.push({ cap: c, titulo: 'O que troca de lugar',
    palco: cartao('Primal e dual, lado a lado', `<div class="rolagem"><table class="compara"><thead><tr><th></th><th>Primal</th><th>Dual</th></tr></thead><tbody>
      <tr><td>Objetivo</td><td><b>max</b> Z</td><td><b>min</b> W</td></tr>
      <tr><td>Variáveis</td><td><b>3</b>: x₁, x₂, x₃<br>uma por serviço</td><td><b>2</b>: y₁, y₂<br>uma por recurso</td></tr>
      <tr><td>Restrições</td><td><b>2</b>, uma por recurso</td><td><b>3</b>, uma por serviço</td></tr>
      <tr><td>Sinal das restrições</td><td><b>≤</b></td><td><b>≥</b></td></tr>
      <tr><td>Números do objetivo</td><td>receitas: 3, 2, 4</td><td>disponível: 10, 8</td></tr>
      <tr><td>Lado direito</td><td>disponível: 10, 8</td><td>receitas: 3, 2, 4</td></tr>
      <tr><td>Tabela lida em</td><td>linhas</td><td>colunas</td></tr></tbody></table></div>`),
    texto: `<p>Tudo troca de papel:</p>
      <ul><li><b>max</b> vira <b>min</b>;</li><li><b>≤</b> vira <b>≥</b>;</li><li>o que era lado direito vai para o objetivo, e o que era objetivo vai para o lado direito;</li><li>cada <b>restrição</b> do primal vira uma <b>variável</b> do dual, e cada variável vira uma restrição.</li></ul>
      <p class="concl">3 variáveis e 2 restrições viram <b>2 variáveis e 3 restrições</b>.</p>` });
  const eixo3 = `<svg viewBox="0 0 230 180" role="img" aria-label="Três eixos: x1, x2 e x3">
      <polygon points="170,128 106,42 52,142" fill="#e8f0fa" stroke="#9db7d8" stroke-width="1.5"/>
      <g stroke="#1b1f24" stroke-width="2.2" stroke-linecap="round"><line x1="106" y1="108" x2="206" y2="134"/><line x1="106" y1="108" x2="106" y2="16"/><line x1="106" y1="108" x2="30" y2="156"/></g>
      <g font-size="16" font-weight="700"><text x="210" y="142">x₁</text><text x="114" y="22">x₃</text><text x="8" y="166">x₂</text></g></svg>`;
  const eixo2 = `<svg viewBox="0 0 230 180" role="img" aria-label="Dois eixos: y1 e y2">
      <polygon points="50,40 80,96 124,132 180,150 214,150 214,22 50,22" fill="#e8f0fa"/>
      <polyline points="50,40 80,96 124,132 180,150" fill="none" stroke="#257de0" stroke-width="3" stroke-linejoin="round"/>
      <g stroke="#1b1f24" stroke-width="2.2" stroke-linecap="round"><line x1="50" y1="150" x2="216" y2="150"/><line x1="50" y1="150" x2="50" y2="16"/></g>
      <g font-size="16" font-weight="700"><text x="200" y="170">y₁</text><text x="22" y="26">y₂</text></g></svg>`;
  passos.push({ cap: c, titulo: 'De três variáveis para duas',
    palco: cartao('Por que o dual cabe no papel', `<div class="eixos"><figure>${eixo3}<figcaption><b>Primal:</b> 3 variáveis, 3 eixos.<br>Seria um desenho em 3 dimensões.</figcaption></figure><figure>${eixo2}<figcaption><b>Dual:</b> 2 variáveis, 2 eixos.<br>Cabe em uma folha.</figcaption></figure></div>`),
    texto: `<p>Resolver um problema pelo <b>gráfico</b> só funciona com 2 variáveis, uma para cada eixo do papel.</p>
      <p>O primal tem 3 variáveis (x<sub>1</sub>, x<sub>2</sub>, x<sub>3</sub>): precisaria de três eixos.</p>
      <p>O dual tem só 2 (y<sub>1</sub>, y<sub>2</sub>), porque o primal tem só 2 restrições. Ele cabe no plano.</p>
      <p class="concl">Como Z* = W*, resolver o dual no gráfico entrega o valor ótimo do problema original. É por isso que a questão 4 pede o gráfico do <b>dual</b>.</p>` });
  const colM = (cls, v) => `<div class="matriz" style="grid-template-columns:auto">${v.map(x => `<span class="${cls}">${x}</span>`).join('')}</div>`;
  const cores = ['c-l1', 'c-l2'];
  const mA = `<div class="matriz" style="grid-template-columns:repeat(3,auto)">${P.A.map((lin, i) => lin.map(x => `<span class="${cores[i]}">${x}</span>`).join('')).join('')}</div>`;
  const mAt = `<div class="matriz" style="grid-template-columns:repeat(2,auto)">${P.A[0].map((_, j) => P.A.map((lin, i) => `<span class="${cores[i]}">${lin[j]}</span>`).join('')).join('')}</div>`;
  passos.push({ cap: c, titulo: 'Forma matricial do dual',
    palco: cartao('As mesmas caixinhas, em outro lugar', `<div class="matrizes"><div class="par">A = ${mA}</div><div class="par">Aᵀ = ${mAt}</div></div>
        <div class="matrizes" style="margin-top:14px"><div class="par">y = ${colM('', ['y₁', 'y₂'])}</div><div class="par">b = ${colM('c-b', P.b)}</div><div class="par">c = ${colM('c-c', P.c)}</div></div>
        <div class="rotulo">O dual escrito com as letras</div>${modelo(['min W = bᵀy', 'sujeito a  Aᵀy ≥ c', '           y ≥ 0'])}
        <div class="rotulo">Para comparar, o primal</div>${modelo(['max Z = cᵀx', 'sujeito a  A x ≤ b', '           x ≥ 0'])}`),
    texto: `<p>A forma matricial usa as mesmas caixinhas da questão 1, trocadas de lugar:</p>
      <ul><li>${chip('c-b', 'b')} foi para o objetivo;</li><li>${chip('c-c', 'c')} foi para o lado direito;</li><li>A virou <b>Aᵀ</b>, a transposta.</li></ul>
      <p>Transpor é virar as linhas em colunas: a ${chip('c-l1', 'primeira linha')} de A é a primeira coluna de Aᵀ, e a ${chip('c-l2', 'segunda linha')} é a segunda coluna.</p>
      <p>Na prática, Aᵀ são os números das três restrições que você já escreveu.</p>` });

  // =====================================================================
  // 3. Interpretação (questão 2b)
  // =====================================================================
  c = cap('Interpretação');
  passos.push({ cap: c, titulo: 'Questão 2b: y₁ e y₂ são preços', palco: montando({}, 12, 0),
    texto: `${pedido('Questão 2b', 'Interprete, no contexto do texto-base, o significado das variáveis duais y₁ e y₂ e de cada restrição do dual.')}
      <p>Cada y é o <b>valor de um recurso</b>, chamado de preço-sombra. Frases prontas:</p>
      <ul><li>y<sub>1</sub> é o valor, em mil reais, de cada milhar de vCPU·hora: quanto a receita Z aumentaria se a empresa tivesse 1 milhar de vCPU·hora a mais.</li>
      <li>y<sub>2</sub> é o valor, em mil reais, de cada milhar de GB·hora: quanto Z aumentaria com 1 milhar de GB·hora a mais.</li></ul>` });
  passos.push({ cap: c, titulo: 'Cada restrição fala de um serviço', palco: montando({}, 12, 0),
    texto: `<p>O lado esquerdo é quanto valem os recursos que um lote consome. O lado direito é a receita desse lote.</p>
      <ul><li><b>2y₁ + y₂ ≥ 3:</b> um lote de treinamento consome 2 milhares de vCPU·hora e 1 de GB·hora; o valor desses recursos tem que ser pelo menos a receita do lote, 3 mil reais.</li>
      <li><b>y₁ + 2y₂ ≥ 2:</b> o mesmo para a transcodificação, que consome 1 e 2 e rende 2 mil reais.</li>
      <li><b>3y₁ + y₂ ≥ 4:</b> o mesmo para a inferência, que consome 3 e 1 e rende 4 mil reais.</li></ul>` });
  passos.push({ cap: c, titulo: 'E a função objetivo', palco: montando({ hlCol: 'disp' }, 12, 0),
    texto: `<p><b>W = 10y₁ + 8y₂</b> é o valor total dos recursos disponíveis em um dia.</p>
      <p class="concl">O dual procura os <b>menores preços</b> que ainda cobrem a receita de cada serviço.</p>` });

  // =====================================================================
  // O gráfico (questão 4)
  // =====================================================================
  const R = [
    { id: 'R1', a: 2, b: 1, c: 3, cor: '#257de0', eq: '2y₁ + y₂ ≥ 3', rot: { t: 0.2, ancora: 'end', dx: -9, dy: 5 }, seta: 0.86 },
    { id: 'R2', a: 1, b: 2, c: 2, cor: '#f47230', eq: 'y₁ + 2y₂ ≥ 2', rot: { t: 0.27, ancora: 'middle', dx: -4, dy: 22 }, seta: 0.86 },
    { id: 'R3', a: 3, b: 1, c: 4, cor: '#00b894', eq: '3y₁ + y₂ ≥ 4', rot: { t: 0.1, ancora: 'start', dx: 10, dy: 5 }, seta: 0.26 },
  ];
  const V = { A: [0, 4], B: [1, 1], C: [4 / 3, 1 / 3], D: [2, 0] };
  const VROT = { A: 'A (0; 4)', B: 'B (1; 1)', C: 'C (4/3; 1/3)', D: 'D (2; 0)' };
  const WV = { A: 32, B: 18, C: 16, D: 20 };
  const LW = 600, LH = 560, M = { l: 62, r: 24, t: 22, b: 52 };
  const XMAX = 2.6, YMAX = 4.6;
  const pw = LW - M.l - M.r, ph = LH - M.t - M.b;
  const X = v => M.l + v / XMAX * pw, Y = v => M.t + ph - v / YMAX * ph;
  const br = v => String(Math.round(v * 100) / 100).replace('.', ',');

  function desenha(s) {
    let h = `<svg viewBox="0 0 ${LW} ${LH}" role="img" aria-label="Gráfico do dual no plano y1, y2">
      <defs><pattern id="hach" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#6b7684" stroke-width="1.3"/></pattern>
        <clipPath id="area"><rect x="${M.l}" y="${M.t}" width="${pw}" height="${ph}"/></clipPath></defs>`;
    for (let v = 0.5; v <= XMAX; v += 0.5) h += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(YMAX)}" stroke="#e6e9ed"/>`;
    for (let v = 1; v <= YMAX; v += 1) h += `<line x1="${X(0)}" y1="${Y(v)}" x2="${X(XMAX)}" y2="${Y(v)}" stroke="#e6e9ed"/>`;
    if (s.regiao) {
      const p = [[0, 4], [1, 1], [4 / 3, 1 / 3], [2, 0], [XMAX, 0], [XMAX, YMAX], [0, YMAX]].map(q => X(q[0]) + ',' + Y(q[1])).join(' ');
      const k = s.novo === 'regiao' ? 'aparece' : '';
      h += `<g class="${k}"><polygon points="${p}" fill="#e8f0fa"/><polygon points="${p}" fill="url(#hach)" opacity=".35"/></g>
        <text x="${X(1.75)}" y="${Y(2.9)}" font-size="17" font-weight="700" text-anchor="middle" fill="#1b1f24" class="${k}">região viável</text>`;
    }
    h += `<line x1="${X(0)}" y1="${Y(0)}" x2="${X(XMAX)}" y2="${Y(0)}" stroke="#1b1f24" stroke-width="2"/>
      <line x1="${X(0)}" y1="${Y(0)}" x2="${X(0)}" y2="${Y(YMAX)}" stroke="#1b1f24" stroke-width="2"/>
      <text x="${X(XMAX) - 4}" y="${Y(0) + 40}" font-size="17" font-weight="700" text-anchor="end">y₁</text>
      <text x="${X(0) - 44}" y="${Y(YMAX) + 14}" font-size="17" font-weight="700">y₂</text>`;
    for (let v = 0; v <= XMAX; v += 0.5) h += `<line x1="${X(v)}" y1="${Y(0)}" x2="${X(v)}" y2="${Y(0) + 6}" stroke="#1b1f24"/><text x="${X(v)}" y="${Y(0) + 22}" font-size="14" text-anchor="middle" fill="#5c6670">${br(v)}</text>`;
    for (let v = 1; v <= YMAX; v += 1) h += `<line x1="${X(0) - 6}" y1="${Y(v)}" x2="${X(0)}" y2="${Y(v)}" stroke="#1b1f24"/><text x="${X(0) - 11}" y="${Y(v) + 5}" font-size="14" text-anchor="end" fill="#5c6670">${v}</text>`;
    if (s.w) {
      h += `<g clip-path="url(#area)"><line id="obj" x1="${X(0)}" y1="${Y(s.w / P.b[1])}" x2="${X(s.w / P.b[0])}" y2="${Y(0)}" stroke="#1b1f24" stroke-width="2.5" stroke-dasharray="9 6"/></g>
        <text id="objrot" x="${X(XMAX) - 8}" y="${Y(YMAX) + 22}" font-size="19" font-weight="700" text-anchor="end">W = ${br(s.w)}</text>`;
    }
    R.forEach(r => {
      if (!s.retas.includes(r.id)) return;
      const x1 = X(0), y1 = Y(r.c / r.b), x2 = X(r.c / r.a), y2 = Y(0);
      const apagada = s.foco && !s.foco.includes(r.id);
      h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${r.cor}" stroke-width="${apagada ? 2.5 : 3.5}" stroke-linecap="round" opacity="${apagada ? .35 : 1}" class="${s.novo === r.id ? 'traca' : ''}"><title>${r.id}: ${r.eq}</title></line>`;
      const lx = x1 + (x2 - x1) * r.rot.t + r.rot.dx, ly = y1 + (y2 - y1) * r.rot.t + r.rot.dy;
      h += `<text x="${lx}" y="${ly}" font-size="16" font-weight="700" text-anchor="${r.rot.ancora}" fill="#1b1f24" stroke="#fff" stroke-width="4" paint-order="stroke" opacity="${apagada ? .4 : 1}">${r.id}</text>`;
      if (s.setas) {
        const mx = x1 + (x2 - x1) * r.seta, my = y1 + (y2 - y1) * r.seta;
        let nx = -(y2 - y1), ny = (x2 - x1);
        if (nx < 0) { nx = -nx; ny = -ny; }
        const n = Math.hypot(nx, ny); nx /= n; ny /= n;
        const tx = mx + nx * 30, ty = my + ny * 30, bx = mx + nx * 20, by = my + ny * 20;
        h += `<g class="${s.novo === 'setas' ? 'aparece' : ''}"><line x1="${mx}" y1="${my}" x2="${bx}" y2="${by}" stroke="${r.cor}" stroke-width="3"/>
          <polygon points="${tx},${ty} ${bx - ny * 6},${by + nx * 6} ${bx + ny * 6},${by - nx * 6}" fill="${r.cor}"/></g>`;
      }
    });
    (s.pontos || []).forEach(p => {
      const r = R.find(q => q.id === p.r);
      [[0, r.c / r.b, 12, 5], [r.c / r.a, 0, 6, -12]].forEach(q => {
        h += `<circle cx="${X(q[0])}" cy="${Y(q[1])}" r="${p.rotulo ? 6 : 4}" fill="${r.cor}" stroke="#fff" stroke-width="2" class="${p.rotulo && s.novo === 'pontos' ? 'surge' : ''}"><title>${r.id} corta o eixo em (${br(q[0])}; ${br(q[1])})</title></circle>`;
        if (p.rotulo) h += `<text x="${X(q[0]) + q[2]}" y="${Y(q[1]) + q[3]}" font-size="15" font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke">(${br(q[0])}; ${br(q[1])})</text>`;
      });
    });
    if (s.falso) {
      const cx = X(1.2), cy = Y(0.4);
      h += `<g class="${s.novo === 'falso' ? 'surge' : ''}"><line x1="${cx - 8}" y1="${cy - 8}" x2="${cx + 8}" y2="${cy + 8}" stroke="#c92a2a" stroke-width="4"/><line x1="${cx - 8}" y1="${cy + 8}" x2="${cx + 8}" y2="${cy - 8}" stroke="#c92a2a" stroke-width="4"/></g>
        <text x="${cx - 6}" y="${cy + 30}" font-size="15" font-weight="700" text-anchor="end" fill="#c92a2a" stroke="#fff" stroke-width="4" paint-order="stroke">(1,2; 0,4) não é vértice</text>`;
    }
    (s.vertices || []).forEach(k => {
      const [vx, vy] = V[k], foco = s.vfoco === k;
      if (s.otimo === k) h += `<circle cx="${X(vx)}" cy="${Y(vy)}" r="15" fill="none" stroke="#c92a2a" stroke-width="3.5" class="surge"/>`;
      h += `<circle cx="${X(vx)}" cy="${Y(vy)}" r="${foco ? 9 : 6.5}" fill="#1b1f24" stroke="#fff" stroke-width="2.5" class="${foco || s.novo === 'vertices' ? 'surge' : ''}"><title>Vértice ${VROT[k]}, W = ${WV[k]}</title></circle>`;
      const dx = k === 'D' ? 4 : 13, dy = k === 'D' ? -14 : (k === 'A' ? -4 : -10);
      h += `<text x="${X(vx) + dx}" y="${Y(vy) + dy}" font-size="${foco ? 17 : 15}" font-weight="700" stroke="#fff" stroke-width="4" paint-order="stroke">${s.rotuloCurto && !foco ? k : VROT[k]}</text>`;
    });
    return h + '</svg>';
  }
  const legenda = s => '<div class="legenda">' + R.filter(r => s.retas.includes(r.id)).map(r => `<span><i style="background:${r.cor}"></i><b>${r.id}</b> ${r.eq}</span>`).join('') +
    (s.w ? '<span><i style="background:repeating-linear-gradient(90deg,#1b1f24 0 5px,transparent 5px 8px)"></i>reta do W</span>' : '') + '</div>';
  const grafico = g => cartao('O desenho no papel', `<div class="grafico">${desenha(g)}</div>${legenda(g)}`);

  // ---------- 4. Retas e região (questão 4a) ----------
  c = cap('Gráfico: retas');
  passos.push({ cap: c, titulo: 'Questão 4a: o que vai ser desenhado', palco: grafico({ retas: [] }),
    texto: `${pedido('Questão 4a', 'Represente graficamente no plano (y₁, y₂) cada uma das restrições do problema dual e hachure a <b>região viável</b>.')}
      ${pre(['min W = 10y₁ + 8y₂', '', 'R1:  2y₁ +  y₂ ≥ 3', 'R2:   y₁ + 2y₂ ≥ 2', 'R3:  3y₁ +  y₂ ≥ 4', '     y₁, y₂ ≥ 0'])}
      <p>Desenhe dois eixos: <b>y₁ deitado</b> e <b>y₂ em pé</b>. Só o canto de cima à direita, porque y₁ e y₂ são ≥ 0.</p>
      <p>Cada restrição vai virar uma reta.</p>` });
  const cortes = {
    R1: ['2y₁ + y₂ = 3', 'y₁ = 0  →  y₂ = 3          ponto (0; 3)', 'y₂ = 0  →  2y₁ = 3', '        →  y₁ = 1,5        ponto (1,5; 0)'],
    R2: ['y₁ + 2y₂ = 2', 'y₁ = 0  →  2y₂ = 2', '        →  y₂ = 1          ponto (0; 1)', 'y₂ = 0  →  y₁ = 2          ponto (2; 0)'],
    R3: ['3y₁ + y₂ = 4', 'y₁ = 0  →  y₂ = 4          ponto (0; 4)', 'y₂ = 0  →  3y₁ = 4', '        →  y₁ = 1,33       ponto (1,33; 0)'],
  };
  const feitas = [];
  R.forEach((r, i) => {
    passos.push({ cap: c, titulo: `Restrição ${i + 1}: achar dois pontos`,
      palco: grafico({ retas: [...feitas], pontos: [...feitas.map(id => ({ r: id })), { r: r.id, rotulo: true }], novo: 'pontos' }),
      texto: `<p>Troque o <b>≥</b> por <b>=</b> para ter a reta.</p>
        <p>Para desenhar uma reta bastam dois pontos. O jeito mais fácil é <b>zerar uma letra de cada vez</b>: isso dá o ponto onde a reta corta cada eixo.</p>`,
      conta: cortes[r.id] });
    feitas.push(r.id);
    passos.push({ cap: c, titulo: `Restrição ${i + 1}: ligar os pontos`,
      palco: grafico({ retas: [...feitas], pontos: feitas.map(id => ({ r: id, rotulo: id === r.id })), novo: r.id }),
      texto: `<p>Marque os dois pontos e ligue com a régua.</p><p>Escreva <b>${r.id}</b> ao lado da reta, para não confundir depois.</p>
        ${i === 2 ? '<p class="concl">As três retas estão no papel.</p>' : ''}` });
  });
  const tudo = ['R1', 'R2', 'R3'], pts = tudo.map(id => ({ r: id }));
  passos.push({ cap: c, titulo: 'Qual lado de cada reta vale?', palco: grafico({ retas: tudo, pontos: pts, setas: true, novo: 'setas' }),
    texto: `<p>A reta é onde a conta dá <b>exatamente</b> o valor da direita. De um lado dela dá menos, do outro dá mais. Para saber qual lado serve, teste o ponto <b>(0; 0)</b>:</p>
      ${pre(['R1:  2×0 + 0 = 0 ≥ 3 ?  não', 'R2:  0 + 2×0 = 0 ≥ 2 ?  não', 'R3:  3×0 + 0 = 0 ≥ 4 ?  não'])}
      <p>A origem não serve em nenhuma. Então vale o <b>outro</b> lado, o de longe da origem.</p>
      <p class="concl">Com "≥", vale o lado de cima e da direita de cada reta. Desenhe uma setinha em cada uma.</p>` });
  passos.push({ cap: c, titulo: 'Hachurar a região viável', palco: grafico({ retas: tudo, pontos: pts, setas: true, regiao: true, novo: 'regiao' }),
    texto: `<p>A região viável é onde as <b>três</b> restrições valem ao mesmo tempo: acima das três retas.</p>
      <p>A borda de baixo é sempre o pedaço de reta que está <b>mais para cima</b> naquele trecho.</p>
      <p>A região é aberta para cima e para a direita. Faz sentido: preço alto sempre cobre a receita. Como o objetivo é o menor W, a resposta vai estar na borda de baixo.</p>
      <p class="concl">Letra a pronta: três retas com nome, as setinhas e a região hachurada.</p>` });

  // ---------- 5. Vértices (questão 4b) ----------
  c = cap('Vértices');
  const base = { retas: tudo, regiao: true }, quatro = ['A', 'B', 'C', 'D'];
  passos.push({ cap: c, titulo: 'Questão 4b: os vértices são as quinas', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, novo: 'vertices' }),
    texto: `${pedido('Questão 4b', 'Determine as coordenadas de todos os <b>vértices</b> da região viável e calcule o valor de W em cada um deles.')}
      <p>Percorra a borda da região da esquerda para a direita. Ela começa no eixo y₂ pela R3, passa para a R1, depois para a R2 e termina no eixo y₁.</p>
      <p class="concl">Cada troca de reta é uma quina. São 4 vértices: A, B, C e D.</p>` });
  passos.push({ cap: c, titulo: 'Vértice A', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, vfoco: 'A', foco: ['R3'] }),
    texto: `<p>A fica no eixo y₂, onde y₁ = 0.</p><p>As três retas cortam esse eixo em 3, 1 e 4. Vale a que corta <b>mais alto</b>: a R3, em 4.</p><p class="concl">A = (0; 4)</p>` });
  passos.push({ cap: c, titulo: 'Vértice B', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, vfoco: 'B', foco: ['R1', 'R3'] }),
    texto: `<p>B é o cruzamento da <b>R3</b> com a <b>R1</b>. Cruzamento de duas retas é um sistema de duas equações.</p><p>As duas têm "+ y₂", então subtrair uma da outra faz o y₂ sumir.</p><p class="concl">B = (1; 1)</p>`,
    conta: ['R3:  3y₁ + y₂ = 4', 'R1:  2y₁ + y₂ = 3', 'R3 − R1:  y₁ = 1', 'na R1:  2×1 + y₂ = 3', '        y₂ = 1'] });
  passos.push({ cap: c, titulo: 'Vértice C', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, vfoco: 'C', foco: ['R1', 'R2'] }),
    texto: `<p>C é o cruzamento da <b>R1</b> com a <b>R2</b>. Isole o y₂ na R1 e troque na R2.</p><p class="concl">C = (4/3; 1/3), ou (1,33; 0,33)</p>`,
    conta: ['R1:  y₂ = 3 − 2y₁', 'R2:  y₁ + 2×(3 − 2y₁) = 2', '     y₁ + 6 − 4y₁ = 2', '     −3y₁ = −4', '     y₁ = 4/3 = 1,33', '     y₂ = 3 − 2×(4/3) = 1/3 = 0,33'] });
  passos.push({ cap: c, titulo: 'Vértice D', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, vfoco: 'D', foco: ['R2'] }),
    texto: `<p>D fica no eixo y₁, onde y₂ = 0.</p><p>As três retas cortam esse eixo em 1,5, em 2 e em 1,33. Vale a que corta <b>mais longe</b>: a R2, em 2.</p><p class="concl">D = (2; 0)</p>` });
  passos.push({ cap: c, titulo: 'Cuidado: cruzamento que não é vértice', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, falso: true, novo: 'falso', foco: ['R2', 'R3'] }),
    texto: `<p>A R2 e a R3 também se cruzam, no ponto (1,2; 0,4). Mas ele fica <b>fora</b> da região hachurada.</p>
      <p>Para provar, teste o ponto na restrição que sobrou, a R1:</p>${pre(['2×1,2 + 0,4 = 2,8', '2,8 ≥ 3 ?  não'])}
      <p class="aviso">Só é vértice o cruzamento que respeita <b>todas</b> as restrições. No desenho: quina da região é vértice, cruzamento fora dela não é.</p>` });
  passos.push({ cap: c, titulo: 'W em cada vértice', palco: grafico({ ...base, vertices: quatro }),
    texto: `<p>Jogue cada vértice em <b>W = 10y₁ + 8y₂</b>:</p>
      <table><tr><th>Vértice</th><th>Conta</th><th>W</th></tr>
      <tr><td>A (0; 4)</td><td>10×0 + 8×4</td><td>32</td></tr>
      <tr><td>B (1; 1)</td><td>10×1 + 8×1</td><td>18</td></tr>
      <tr class="melhor"><td>C (4/3; 1/3)</td><td>10×4/3 + 8×1/3</td><td>16</td></tr>
      <tr><td>D (2; 0)</td><td>10×2 + 8×0</td><td>20</td></tr></table>
      <p class="concl">O problema é de <b>min</b>, então ganha o menor W: 16, no vértice C.</p>` });

  // ---------- 6. Função objetivo (questão 4c) ----------
  c = cap('Função objetivo');
  const desce = (de, ate) => palco => {
    const t0 = performance.now(), dur = 2600, espera = 700;
    let quadro = null;
    const anda = t => {
      const p = Math.max(0, Math.min(1, (t - t0 - espera) / dur));
      const w = de + (ate - de) * (p * p * (3 - 2 * p));
      const l = palco.querySelector('#obj'), r = palco.querySelector('#objrot');
      if (!l) return;
      l.setAttribute('y1', Y(w / P.b[1])); l.setAttribute('x2', X(w / P.b[0]));
      r.textContent = 'W = ' + br(Math.round(w * 10) / 10);
      if (p < 1) quadro = requestAnimationFrame(anda);
    };
    quadro = requestAnimationFrame(anda);
    const fim = setTimeout(() => anda(t0 + espera + dur), espera + dur + 300);
    return () => { cancelAnimationFrame(quadro); clearTimeout(fim); };
  };
  passos.push({ cap: c, titulo: 'Questão 4c: traçar a função objetivo', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, w: 30 }), depois: desce(30, 16),
    texto: `${pedido('Questão 4c', 'Trace a função objetivo, indique a solução ótima do dual e compare W* com o valor Z* obtido na Questão 3.')}
      <p>A função objetivo também vira reta: escolha um valor de W e desenhe <b>10y₁ + 8y₂ = W</b>, tracejada.</p>
      <p>Todas as retas de W são paralelas. Quanto mais perto da origem, menor o W.</p>
      <p>Desça a reta em direção à origem até o <b>último ponto</b> em que ela ainda toca a região.</p>
      <p class="concl">Ela para no vértice C, com W = 16.</p>` });
  passos.push({ cap: c, titulo: 'A reta que vai no papel', palco: grafico({ ...base, vertices: quatro, rotuloCurto: true, w: 16, otimo: 'C', vfoco: 'C' }),
    texto: `<p>Na prova, desenhe só a reta do W ótimo, achando os dois pontos como nas outras:</p>`,
    conta: ['10y₁ + 8y₂ = 16', 'y₁ = 0  →  y₂ = 2       ponto (0; 2)', 'y₂ = 0  →  y₁ = 1,6     ponto (1,6; 0)'] });
  passos.push({ cap: c, titulo: 'Resposta e comparação', palco: grafico({ ...base, vertices: quatro, w: 16, otimo: 'C' }),
    texto: `${pre(['Solução ótima do dual:', 'y₁ = 4/3   y₂ = 1/3   W* = 16', '', 'Comparação com a questão 3:', 'Z* = 16 = W*'])}
      <p>O gráfico chegou ao mesmo 16 que o simplex encontrou para o problema original.</p>` });

  // =====================================================================
  // 7. Fechando
  // =====================================================================
  c = cap('Fechando');
  const fim = tabelaFinal();
  const y1 = fim.rows[ZR][3], y2 = fim.rows[ZR][4];
  passos.push({ cap: c, titulo: 'O mesmo resultado na tabela do simplex',
    palco: cartao('Tabela final do simplex (problema original)', tableau(fim, { [ZR + ',3']: 'fator', [ZR + ',4']: 'fator', [ZR + ',' + NV]: 'ok' })),
    texto: `<p>O simplex resolve o primal, mas a tabela final dele também guarda a resposta do dual: na <b>linha Z, embaixo das folgas</b>.</p>
      <ul><li>embaixo de s<sub>1</sub>: y<sub>1</sub> = <b>${y1.fr()}</b></li><li>embaixo de s<sub>2</sub>: y<sub>2</sub> = <b>${y2.fr()}</b></li></ul>
      <p>São os mesmos valores do vértice C do gráfico, e o canto da tabela mostra Z* = ${fim.rows[ZR][NV].fr()} = W*.</p>
      <p class="concl">Simplex e gráfico do dual são dois caminhos para a mesma resposta. Se os dois baterem, a prova está certa.</p>` });
  const custo = j => new F(P.A[0][j]).mul(y1).soma(new F(P.A[1][j]).mul(y2));
  const linhasPreco = P.servicos.map((s, j) => {
    const v = custo(j), igual = v.sub(new F(P.c[j])).zero;
    return `<tr class="${igual ? '' : 'alerta'}"><td>${s}</td><td>${P.A[0][j]}×${y1.fr()} + ${P.A[1][j]}×${y2.fr()} = <b>${v.fr()}</b></td><td>${P.c[j]}</td><td>${igual ? 'empata: compensa' : 'recursos valem mais: não compensa'}</td></tr>`;
  }).join('');
  const sobra = custo(2).sub(new F(P.c[2]));
  passos.push({ cap: c, titulo: 'O que os preços explicam', palco: cartao('Tabela de dados', tabelaDados({ y: true })) + cartao('Tabela final do simplex', tableau(fim, { [ZR + ',2']: 'fator' })),
    texto: `<p>Com y<sub>1</sub> = ${y1.fr()} e y<sub>2</sub> = ${y2.fr()}, dá para ver por que a resposta do primal foi x<sub>3</sub> = 0:</p>
      <table><tr><th>Serviço</th><th>Valor dos recursos de um lote</th><th>Receita</th><th></th></tr>${linhasPreco}</table>
      <p>A inferência tem a maior receita por lote, mas consome recursos que valem ${custo(2).fr()} (4,33) para render 4. Os mesmos recursos rendem mais nos outros dois serviços.</p>
      <p>A diferença, ${sobra.fr()}, é o número da linha Z embaixo do x<sub>3</sub> na tabela final.</p>` });
  passos.push({ cap: c, titulo: 'Resumo do dual', palco: cartao('Dois problemas, a mesma tabela', `<div class="lado"><div><div class="rotulo">Primal: quantidades</div>${modelo(PRIMAL)}</div><div><div class="rotulo">Dual: preços</div>${modelo(DUAL.slice(4))}</div></div>`),
    texto: `<p class="concl">Disponível vai para o objetivo, receita vai para o lado direito, e a tabela se lê em colunas.</p>
      <ul><li>max vira min, e ≤ vira ≥.</li><li>Cada restrição do primal vira uma variável do dual.</li><li>Os y são preços dos recursos; cada restrição do dual fala de um serviço.</li><li>No ótimo, Z* = W*.</li><li>O dual de um problema com 2 restrições tem 2 variáveis e pode ser resolvido no gráfico.</li></ul>
      <p><a class="botao" href="index.html">Voltar ao início</a><a class="botao claro" href="simplex.html">Ver o simplex</a></p>` });

  return { passos, capitulos };
};
