/* simplex.js
   Apresentação 1: do enunciado à solução ótima pelo método simplex.
   As telas das iterações são geradas a partir dos dados (SX.P), casa por casa. */
window.montaSimplex = function () {
  'use strict';
  const { F, cfg, mmc, P, VARS, NV, ZR, nome, coluna, num, par, chip, lista, pre, cartao, pedido,
    enunciado, tabelaDados, modelo, tabelaInicial, copia, escolhe, tableau } = SX;
  const decimal = cfg.formato === 'decimal';
  const passos = [], capitulos = [];
  const cap = n => { capitulos.push({ nome: n, inicio: passos.length }); return n; };
  let c;

  // =====================================================================
  // 1. O problema
  // =====================================================================
  c = cap('O problema');
  const leitura = on => cartao('Texto-base da prova', enunciado(on));
  passos.push({ cap: c, titulo: 'O enunciado', palco: leitura([]),
    texto: `<p>Este é o texto-base da prova. Todas as questões usam este mesmo problema.</p>
      <p>Antes de qualquer conta, leia procurando quatro coisas:</p>
      <ol><li>O que a empresa <b>decide</b>.</li><li>O que ela <b>quer</b>.</li><li>O que <b>limita</b> a decisão.</li><li>Quanto cada opção <b>gasta</b> e <b>rende</b>.</li></ol>
      <p>As próximas telas marcam cada uma no texto.</p>` });
  passos.push({ cap: c, titulo: 'O que se decide e o que se quer', palco: leitura(['dec', 'obj', 'v', 'z']),
    texto: `<p><b>Decisão:</b> quantos lotes de cada serviço aceitar por dia. São três números desconhecidos, as <b>variáveis de decisão</b>: x<sub>1</sub>, x<sub>2</sub> e x<sub>3</sub>.</p>
      <p><b>Objetivo:</b> maximizar a receita diária, que o enunciado chama de Z.</p>
      <p class="concl">Todo problema de programação linear começa assim: variáveis e um objetivo de máximo ou de mínimo.</p>` });
  passos.push({ cap: c, titulo: 'O que limita', palco: leitura(['b1', 'b2']),
    texto: `<p>A empresa não pode aceitar lotes à vontade, porque dois recursos acabam:</p>
      <ul><li>10 milhares de vCPU·hora por dia.</li><li>8 milhares de GB·hora por dia.</li></ul>
      <p class="concl">Dois recursos limitados viram <b>duas restrições</b>.</p>` });
  passos.push({ cap: c, titulo: 'Quanto cada lote gasta e rende', palco: leitura(['col1', 'col2', 'col3']),
    texto: `<p>São três frases com o mesmo formato, uma para cada serviço. Cada uma traz três números:</p>
      <ul><li>quanto um lote gasta de vCPU;</li><li>quanto gasta de memória;</li><li>quanto rende de receita.</li></ul>
      <p>São nove números soltos no texto. O próximo capítulo organiza todos em uma tabela.</p>` });

  // =====================================================================
  // 2. Tabela de dados
  // =====================================================================
  c = cap('Tabela de dados');
  const comTabela = (on, o) => cartao('Tabela de dados (rascunho)', tabelaDados(o)) + cartao('Texto-base da prova', enunciado(on, true));
  passos.push({ cap: c, titulo: 'Uma tabela para organizar', palco: comTabela([], { colunas: [false, false, false], disp: false }),
    texto: `<p>Monte no rascunho uma tabela com:</p>
      <ul><li>os <b>serviços</b> nas colunas (um para cada variável);</li><li>os <b>recursos</b> nas linhas;</li><li>uma última coluna para o que está <b>disponível</b>;</li><li>uma última linha para a <b>receita</b>.</li></ul>
      <p class="concl">Essa tabela não é pedida na prova, mas todas as questões saem dela.</p>` });
  ['treinamento', 'transcodificação', 'inferência'].forEach((s, j) => {
    const cheias = [0, 1, 2].map(k => k <= j);
    passos.push({ cap: c, titulo: `Coluna ${j === 0 ? 'do treinamento' : j === 1 ? 'da transcodificação' : 'da inferência'}`,
      palco: comTabela(['col' + (j + 1)], { colunas: cheias, disp: false, novo: j }),
      texto: `<p>A frase marcada fala de um lote de <b>${s}</b>. Os três números dela descem pela coluna do ${nome(VARS[j])}:</p>
        <ul><li>${P.A[0][j]} de vCPU·hora;</li><li>${P.A[1][j]} de GB·hora;</li><li>${P.c[j]} de receita.</li></ul>` });
  });
  passos.push({ cap: c, titulo: 'O que está disponível', palco: comTabela(['b1', 'b2'], { novo: 'disp' }),
    texto: `<p>Os limites dos recursos vão para a última coluna: 10 de vCPU·hora e 8 de GB·hora.</p>
      <p>A receita não tem limite, por isso o canto de baixo fica vazio.</p>
      <p class="concl">Tabela pronta. Lida em <b>linhas</b>, ela entrega o modelo. Lida em <b>colunas</b>, entrega o dual (assunto da outra apresentação).</p>` });

  // =====================================================================
  // 3. O modelo (questão 1a)
  // =====================================================================
  c = cap('Modelo');
  const L = [
    'Variáveis de decisão (lotes por dia):',
    '  x₁ = lotes de treinamento',
    '  x₂ = lotes de transcodificação',
    '  x₃ = lotes de inferência',
    '',
    'max Z = 3x₁ + 2x₂ + 4x₃',
    '',
    'sujeito a:',
    '  2x₁ +  x₂ + 3x₃ ≤ 10   <span class="nota">vCPU·hora disponível</span>',
    '   x₁ + 2x₂ +  x₃ ≤  8   <span class="nota">GB·hora disponível</span>',
    '',
    '  x₁, x₂, x₃ ≥ 0',
  ];
  const q1a = (o, ate, n) => cartao('Tabela de dados', tabelaDados(o)) + cartao('Forma algébrica', modelo(L, ate, n));
  passos.push({ cap: c, titulo: 'Questão 1a: forma algébrica', palco: q1a({}, 0, 0),
    texto: `${pedido('Questão 1a', 'Defina as variáveis de decisão e escreva o problema dado na <b>forma algébrica</b> (função objetivo, restrições e domínio das variáveis), indicando o significado de cada restrição.')}
      <p>São quatro peças, sempre na mesma ordem: variáveis, função objetivo, restrições e domínio.</p>
      <p>A tabela de dados, lida em linhas, entrega as quatro.</p>` });
  passos.push({ cap: c, titulo: 'Variáveis de decisão', palco: q1a({}, 4, 3),
    texto: `<p>Uma variável para cada coluna de serviço. Diga o que cada uma significa <b>e a unidade</b>: lotes por dia.</p>
      <p>É o que a empresa controla. Todo o resto do modelo é escrito com essas três letras.</p>` });
  passos.push({ cap: c, titulo: 'Função objetivo', palco: q1a({ hlLin: 'rec' }, 6, 1),
    texto: `<p>A linha da <b>receita</b> vira a função objetivo: cada lote de treinamento rende 3, cada lote de transcodificação rende 2 e cada lote de inferência rende 4.</p>
      <p>Escreva <b>max</b> na frente, porque a empresa quer a maior receita, e use a letra Z, que o enunciado definiu.</p>` });
  passos.push({ cap: c, titulo: 'Restrição do vCPU', palco: q1a({ hlLin: 0 }, 9, 1),
    texto: `<p>A linha do <b>vCPU·hora</b> vira a primeira restrição.</p>
      <p>Do lado esquerdo, o que os três serviços <b>gastam</b>. Do lado direito, o que está <b>disponível</b>. No meio, <b>≤</b>: não dá para gastar mais do que existe.</p>
      <p class="formula">gasto ≤ disponível</p>
      <p>A questão pede o significado de cada restrição, então escreva ao lado.</p>` });
  passos.push({ cap: c, titulo: 'Restrição da memória', palco: q1a({ hlLin: 1 }, 10, 1),
    texto: `<p>A linha do <b>GB·hora</b> vira a segunda restrição, do mesmo jeito.</p>
      <p>Quando o número é 1, ele não precisa ser escrito: 1x₁ é só x₁.</p>` });
  passos.push({ cap: c, titulo: 'Domínio das variáveis', palco: q1a({}, 12, 1),
    texto: `<p>O enunciado diz que não existem lotes negativos e que os lotes são divisíveis. Isso é o domínio:</p>
      <p class="formula">x₁, x₂, x₃ ≥ 0, contínuas</p>
      <p class="concl">A forma algébrica está completa: variáveis, objetivo, restrições com significado e domínio.</p>` });

  // =====================================================================
  // 4. Formas matricial e padrão (questão 1b)
  // =====================================================================
  c = cap('Formas matricial e padrão');
  const col = (cls, v) => `<div class="matriz" style="grid-template-columns:auto">${v.map(x => `<span class="${cls}">${x}</span>`).join('')}</div>`;
  const matrizes = `<div class="matrizes">
      <div class="par">x = ${col('', ['x₁', 'x₂', 'x₃'])}</div>
      <div class="par">c = ${col('c-c', P.c)}</div>
      <div class="par">A = <div class="matriz" style="grid-template-columns:repeat(3,auto)">${P.A.flat().map(x => `<span class="c-A">${x}</span>`).join('')}</div></div>
      <div class="par">b = ${col('c-b', P.b)}</div>
    </div>`;
  passos.push({ cap: c, titulo: 'Questão 1b: forma matricial canônica',
    palco: cartao('Tabela de dados', tabelaDados({ regioes: true })) +
      cartao('Forma matricial canônica', matrizes + '<div class="rotulo">O problema escrito com as letras</div>' +
        modelo(['max Z = cᵀx', 'sujeito a  A x ≤ b', '           x ≥ 0'])),
    texto: `${pedido('Questão 1b', 'Escreva o problema na <b>forma matricial canônica</b>, explicitando <b>c</b>, <b>A</b>, <b>b</b> e <b>x</b>, e em seguida na <b>forma padrão</b>, com a introdução de variáveis de folga, indicando a matriz aumentada.')}
      <p>A forma matricial é a mesma tabela recortada em caixinhas:</p>
      <ul><li>${chip('c-c', 'c')}: a linha da receita.</li><li>${chip('c-A', 'A')}: o miolo, com os consumos.</li><li>${chip('c-b', 'b')}: a coluna do disponível.</li><li>x: as variáveis.</li></ul>
      <p>"cᵀx" é só um jeito curto de escrever 3x₁ + 2x₂ + 4x₃. As três linhas com letras são iguais em todo problema de maximização.</p>` });
  const folgas = [
    'Restrição do vCPU:',
    '  antes:   2x₁ + x₂ + 3x₃      ≤ 10',
    '  depois:  2x₁ + x₂ + 3x₃ + s₁ = 10',
    '',
    'Restrição da memória:',
    '  antes:   x₁ + 2x₂ + x₃      ≤ 8',
    '  depois:  x₁ + 2x₂ + x₃ + s₂ = 8',
  ];
  passos.push({ cap: c, titulo: 'Forma padrão: a variável de folga', palco: cartao('De "≤" para "="', modelo(folgas, 3, 1)),
    texto: `<p>O simplex trabalha com <b>igualdades</b>. A forma padrão troca cada "≤" por "=".</p>
      <p>Para isso, cada restrição ganha uma variável nova, a <b>folga</b>, que guarda o que sobrou do recurso:</p>
      <p class="formula">usado + sobra = disponível</p>
      <p>s<sub>1</sub> é quanto sobrou de vCPU·hora. Se a empresa usar 7 dos 10, s<sub>1</sub> vale 3.</p>` });
  passos.push({ cap: c, titulo: 'Uma folga para cada restrição', palco: cartao('De "≤" para "="', modelo(folgas, 7, 1)),
    texto: `<p>A segunda restrição ganha a sua própria folga: s<sub>2</sub> é quanto sobrou de GB·hora.</p>
      <p class="concl">Duas restrições, duas folgas. O número de folgas é sempre igual ao número de restrições "≤".</p>` });
  const padrao = [
    'max Z = 3x₁ + 2x₂ + 4x₃ + 0s₁ + 0s₂',
    '',
    'sujeito a:',
    '  2x₁ +  x₂ + 3x₃ + s₁      = 10',
    '   x₁ + 2x₂ +  x₃      + s₂ =  8',
    '',
    '  x₁, x₂, x₃, s₁, s₂ ≥ 0',
  ];
  passos.push({ cap: c, titulo: 'Forma padrão completa', palco: cartao('Forma padrão', modelo(padrao)),
    texto: `<p>Dois detalhes que valem ponto:</p>
      <ul><li>As folgas entram no Z com coeficiente <b>0</b>: sobra de recurso não dá receita.</li><li>As folgas também são <b>≥ 0</b>: não existe sobra negativa.</li></ul>
      <p>O problema agora tem 5 variáveis e 2 equações.</p>` });
  const aumentada = { labels: ['', ''], rows: P.A.map((lin, i) => [...lin, ...P.A.map((_, k) => (k === i ? 1 : 0)), P.b[i]].map(x => new F(x))) };
  passos.push({ cap: c, titulo: 'Matriz aumentada',
    palco: cartao('Forma padrão', modelo(padrao.slice(3, 5))) + cartao('Matriz aumentada', tableau(aumentada, { '0,3': 'ok', '1,4': 'ok' }, { semBase: true })),
    texto: `<p>É a forma padrão escrita só com os números.</p>
      <ul><li>Cada <b>equação</b> vira uma linha.</li><li>Cada <b>variável</b> vira uma coluna.</li><li>Quem não aparece na equação ganha <b>0</b>.</li></ul>
      <p>Repare nas folgas: a da própria linha vale 1 e a da outra vale 0. Isso sempre forma uma "escadinha" de 1.</p>
      <p class="concl">Guarde essa matriz. Ela é quase a tabela inicial do simplex.</p>` });

  // =====================================================================
  // 5. Tabela inicial (questão 3a)
  // =====================================================================
  c = cap('Tabela inicial');
  const t0 = tabelaInicial();
  const semZ = copia(t0); semZ.rows[ZR] = semZ.rows[ZR].map(() => null);
  passos.push({ cap: c, titulo: 'Questão 3a: da matriz aumentada para a tabela',
    palco: cartao('Tabela do simplex', tableau(semZ, {}, { labelHL: [0, 1] })),
    texto: `${pedido('Questão 3a', 'Monte a tabela inicial, indicando a base inicial e a solução básica viável correspondente.')}
      <p>A tabela do simplex é a matriz aumentada com duas coisas a mais:</p>
      <ul><li>a coluna <b>Base</b>, que diz qual variável "manda" em cada linha;</li><li>a linha <b>Z</b>, da função objetivo.</li></ul>
      <p>No começo, quem está na base são as folgas: s<sub>1</sub> na primeira linha e s<sub>2</sub> na segunda.</p>` });
  const hlZ = {}; for (let j = 0; j <= NV; j++) hlZ[ZR + ',' + j] = 'novo';
  passos.push({ cap: c, titulo: 'A linha Z', palco: cartao('Tabela do simplex', tableau(t0, hlZ)),
    texto: `<p>A linha Z recebe as receitas com o <b>sinal trocado</b>, 0 embaixo das folgas e 0 no b.</p>
      <p>O sinal troca porque a função objetivo é escrita com tudo do mesmo lado, como as outras equações da tabela.</p>
      <p class="aviso">Esquecer de trocar o sinal é o erro mais comum. Com os números positivos, não existe "mais negativo" e o simplex nem começa.</p>`,
    conta: ['Z = 3x₁ + 2x₂ + 4x₃', 'Z − 3x₁ − 2x₂ − 4x₃ = 0', `linha Z:  ${chip('c-novo', '−3')} ${chip('c-novo', '−2')} ${chip('c-novo', '−4')}  0  0 | 0`] });
  const hlB = {}; for (let r = 0; r <= ZR; r++) hlB[r + ',' + NV] = 'ok';
  passos.push({ cap: c, titulo: 'A solução que a tabela representa', palco: cartao('Tabela do simplex', tableau(t0, hlB)),
    texto: `<p>Toda tabela do simplex é uma solução. A leitura é sempre igual:</p>
      <ul><li>quem está na coluna <b>Base</b> vale o número do <b>b</b> da sua linha;</li><li>quem está fora da base vale <b>0</b>;</li><li>o Z é o canto de baixo à direita.</li></ul>
      ${pre(['Base inicial: s₁ e s₂', 'x₁ = 0, x₂ = 0, x₃ = 0, s₁ = 10, s₂ = 8, Z = 0'])}
      <p>Faz sentido: sem aceitar nenhum lote, sobram todos os recursos e a receita é zero.</p>` });
  passos.push({ cap: c, titulo: 'O plano: quatro passos por iteração', palco: cartao('Tabela do simplex', tableau(t0)),
    texto: `<p>O simplex melhora a solução aos poucos. Cada <b>iteração</b> coloca uma variável nova na base e tira outra, sempre aumentando o Z:</p>
      <ol><li><b>Quem entra:</b> o número mais negativo da linha Z.</li><li><b>Quem sai:</b> o menor resultado de b ÷ coluna que entra.</li><li><b>Linha do pivô:</b> dividir pelo pivô.</li><li><b>Outras linhas:</b> zerar o resto da coluna.</li></ol>
      <p class="concl">Quando não houver mais nenhum negativo na linha Z, a solução é ótima.</p>` });

  // =====================================================================
  // 6 em diante. As iterações (questão 3b), geradas a partir da tabela
  // =====================================================================
  const duas = (a, b) => cartao(a.titulo || 'Tabela antiga', tableau(a.t, a.hl || {}, a.o || {}), a.apagado ? 'apagado' : '') +
    (b ? cartao('Tabela nova', tableau(b.t, b.hl || {}, b.o || {})) : '');
  let tab = tabelaInicial(), it = 0;
  for (let e = escolhe(tab); e; e = escolhe(tab)) {
    it++;
    c = cap('Iteração ' + it);
    const old = copia(tab), z = old.rows[ZR], { pc, pr } = e;
    const vEntra = VARS[pc], vSai = old.labels[pr], piv = old.rows[pr][pc];

    // passo 1: quem entra
    const hlA = {};
    for (let j = 0; j < NV; j++) hlA[ZR + ',' + j] = 'linhaz';
    hlA[ZR + ',' + pc] = 'linhaz alvo';
    const negs = z.slice(0, NV).filter(x => x.neg).map(x => x.str());
    passos.push({ cap: c, titulo: 'Passo 1: quem entra na base', palco: duas({ t: old, hl: hlA, titulo: it === 1 ? 'Tabela inicial' : 'Tabela antiga' }),
      texto: `${it === 1 ? pedido('Questão 3b', 'Execute as iterações necessárias, indicando em cada uma a variável que entra, a que sai (teste da razão mínima) e o elemento pivô. Adote como critério de entrada o maior coeficiente positivo na função objetivo (equivalente ao coeficiente mais negativo na linha Z da tabela).') : ''}
        <p>Olhe <b>só a linha Z</b>, a última.</p>
        <p>${negs.length > 1 ? 'Os negativos são ' + lista(negs) + '. O mais negativo é' : 'O único negativo é'}
        <b>${z[pc].str()}</b>, na coluna do ${nome(vEntra)}.</p>
        <p class="concl"><b>${nome(vEntra)} entra</b> na base.</p>
        ${it === 1 ? '<p>Por que o mais negativo? Ele corresponde ao serviço de maior receita por lote, o que faz o Z crescer mais rápido.</p>' : ''}` });

    // passo 2: quem sai
    const razaoTxt = [];
    for (let r = 0; r < ZR; r++) {
      const a = old.rows[r][pc], b = old.rows[r][NV], q = e.razoes[r];
      razaoTxt[r] = q ? `${b.str()} ÷ ${a.str()} = ${q.str()}${!decimal && !q.inteiro ? ' ≈ ' + q.dec(2) : ''}` : 'não entra no teste';
    }
    razaoTxt[ZR] = '';
    const hlB2 = {};
    for (let r = 0; r < ZR; r++) { hlB2[r + ',' + pc] = 'usado'; hlB2[r + ',' + NV] = 'usado'; }
    passos.push({ cap: c, titulo: 'Passo 2: quem sai da base',
      palco: duas({ t: old, hl: hlB2, o: { colCls: { [pc]: 'colin' }, razoes: razaoTxt, razaoCls: { [pr]: 'menor' } } }),
      texto: `<p>Em cada linha, divida o <b>b</b> pelo número da <b>coluna que entra</b> (${nome(vEntra)}). O b vai em cima.</p>
        <p>A linha Z não participa, e linha com número zero ou negativo na coluna também não.</p>
        <p>O <b>menor</b> resultado é o da linha ${nome(vSai)}.</p>
        <p class="concl"><b>${nome(vSai)} sai</b> da base.</p>
        ${it === 1 ? '<p>Por que o menor? Ele mostra qual recurso acaba primeiro quando a variável que entra começa a crescer.</p>' : ''}` });

    // o pivô
    passos.push({ cap: c, titulo: 'O pivô',
      palco: duas({ t: old, hl: { [pr + ',' + pc]: 'pivo' }, o: { colCls: { [pc]: 'colin' }, rowCls: { [pr]: 'rowout' } } }),
      texto: `<p>O pivô é o número no <b>cruzamento</b> da ${chip('c-entra', 'coluna que entra')} (${nome(vEntra)}) com a ${chip('c-sai', 'linha que sai')} (${nome(vSai)}).</p>
        <p class="concl">Pivô = <b>${piv.str()}</b></p>
        <p>Um jeito de conferir: o pivô é o número pelo qual você dividiu na conta que ganhou o teste da razão.</p>` });

    // passo 3: dividir a linha do pivô
    const nw = { labels: [...old.labels], rows: old.rows.map(r => r.map(() => null)) };
    nw.labels[pr] = vEntra;
    passos.push({ cap: c, titulo: 'Passo 3: dividir a linha do pivô',
      palco: duas({ t: old, hl: { [pr + ',' + pc]: 'pivo' }, o: { rowCls: { [pr]: 'rowout' } } }, { t: copia(nw), o: { labelHL: pr } }),
      texto: `<p>Abra uma <b>tabela nova</b> embaixo da antiga, ainda vazia.</p>
        <p>A linha do pivô troca de nome: sai ${nome(vSai)}, entra <b>${nome(vEntra)}</b>.</p>
        <p>Cada número dessa linha é o antigo dividido pelo pivô (${piv.str()}).</p>` });
    for (let j = 0; j <= NV; j++) {
      const a = old.rows[pr][j], res = a.div(piv);
      nw.rows[pr][j] = res;
      const conta = [`${chip('c-foco', a.str())} ÷ ${chip('c-pivo', piv.str())}`];
      const inverte = !decimal && !piv.inteiro && !a.zero;
      if (inverte) conta.push(`= ${a.str()} × ${piv.inv().str()}`);
      conta.push(`= ${chip('c-novo', res.str())}`);
      const hl = { [pr + ',' + pc]: 'pivo' };
      hl[pr + ',' + j] = (j === pc ? 'foco pivo' : 'foco');
      passos.push({ cap: c, titulo: 'Passo 3: dividir a linha do pivô',
        palco: duas({ t: old, hl }, { t: copia(nw), hl: { [pr + ',' + j]: 'novo' } }), conta,
        apoio: inverte ? `Dividir por ${piv.str()} é o mesmo que multiplicar por ${piv.inv().str()}.` : '',
        texto: `<p>Linha do pivô, coluna <b>${coluna(j)}</b>.</p>
          <p class="regra">novo = ${chip('c-foco', 'antigo')} ÷ ${chip('c-pivo', 'pivô')}</p>
          ${j === pc ? '<p>O pivô dividido por ele mesmo dá 1. É para isso que serve a divisão.</p>' : ''}` });
    }

    // passo 4: zerar o resto da coluna
    for (let r = 0; r <= ZR; r++) {
      if (r === pr) continue;
      const f = old.rows[r][pc], rot = nome(old.labels[r]);
      const hlPivRow = {};
      for (let j = 0; j <= NV; j++) hlPivRow[pr + ',' + j] = 'fontefraca';
      passos.push({ cap: c, titulo: 'Passo 4: zerar o resto da coluna',
        palco: duas({ t: old, hl: { [r + ',' + pc]: 'fator' }, o: { colCls: { [pc]: 'colin' } } }, { t: copia(nw), hl: hlPivRow }),
        texto: `<p>Agora a linha <b>${rot}</b>.</p>
          <p>Dentro da coluna do ${nome(vEntra)}, essa linha tem o número ${chip('c-fator', f.str())}. É ele que precisa virar 0, e ele é o <b>multiplicador</b> da linha inteira.</p>
          <p class="formula">linha ${rot} − ${chip('c-fator', par(f))} × ${chip('c-fonte', 'linha ' + nome(vEntra) + ' nova')}</p>
          ${f.neg ? `<p>Menos com menos dá mais, então é o mesmo que:</p>
          <p class="formula">linha ${rot} + ${f.abs().str()} × ${chip('c-fonte', 'linha ' + nome(vEntra) + ' nova')}</p>` : ''}` });
      for (let j = 0; j <= NV; j++) {
        const o = old.rows[r][j], p = nw.rows[pr][j], prod = f.mul(p), res = o.sub(prod);
        nw.rows[r][j] = res;
        const conta = [`${chip('c-foco', o.str())} − ${chip('c-fator', par(f))} × ${chip('c-fonte', par(p))}`];
        if (prod.zero) {
          conta.push(`= ${o.str()} − 0`);
        } else {
          const sinal = prod.neg ? '+' : '−';
          conta.push(`= ${o.str()} ${sinal} ${prod.abs().str()}`);
          if (!decimal) {
            let den = o.d;
            if (o.d !== prod.d && !o.zero) {
              den = mmc(o.d, prod.d);
              conta.push(`= ${num(o.n * den / o.d)}/${den} ${sinal} ${Math.abs(prod.n) * den / prod.d}/${den}`);
            } else if (o.zero) { den = prod.d; }
            const bruto = o.n * den / o.d - prod.n * den / prod.d;
            if (den !== 1 && res.d !== den) conta.push(`= ${num(bruto)}/${den}`);
          }
        }
        conta.push(`= ${chip('c-novo', res.str())}`);
        const hl = { [r + ',' + pc]: 'fator' };
        hl[r + ',' + j] = (j === pc ? 'foco fator' : 'foco');
        passos.push({ cap: c, titulo: 'Passo 4: zerar o resto da coluna',
          palco: duas({ t: old, hl }, { t: copia(nw), hl: { [pr + ',' + j]: 'fonte', [r + ',' + j]: 'novo' } }), conta,
          apoio: (!prod.zero && !(f.abs().inteiro && f.abs().n === 1)) ? `Conta de apoio: ${par(f)} × ${par(p)} = ${prod.str()}` : '',
          texto: `<p>Linha <b>${rot}</b>, coluna <b>${coluna(j)}</b>.</p>
            <p class="regra">novo = ${chip('c-foco', 'antigo')} − ${chip('c-fator', 'multiplicador')} × ${chip('c-fonte', 'linha ' + nome(vEntra) + ' nova')}</p>
            ${j === pc ? '<p>Esta é a casa que tinha que virar 0.</p>' : ''}` });
      }
    }

    // fim da iteração
    const fim = copia(nw), hlOk = {};
    for (let r = 0; r <= ZR; r++) hlOk[r + ',' + pc] = 'ok';
    const zNovo = fim.rows[ZR];
    const negs2 = zNovo.slice(0, NV).filter(x => x.neg).map(x => x.str());
    const base = fim.labels.slice(0, ZR).map((v, r) => `${nome(v)} = ${fim.rows[r][NV].str()}`);
    passos.push({ cap: c, titulo: 'Tabela pronta', palco: duas({ t: old, apagado: true }, { t: fim, hl: hlOk }),
      texto: `<p>Três conferências antes de seguir:</p>
        <ul><li>a coluna do ${nome(vEntra)} ficou com <b>1</b> no pivô e <b>0</b> no resto;</li><li>nenhum número do <b>b</b> ficou negativo;</li><li>o Z aumentou: de ${z[NV].str()} para <b>${zNovo[NV].str()}</b>.</li></ul>
        <p>Leitura desta tabela: ${lista(base)}, as outras variáveis valem 0.</p>
        <p class="concl">${negs2.length
          ? `Ainda tem negativo na linha Z (${lista(negs2)}). Então vem mais uma iteração, com esta tabela no lugar da antiga.`
          : 'Não tem mais nenhum negativo na linha Z. O simplex terminou.'}</p>` });
    tab = fim;
  }

  // =====================================================================
  // Resposta (questões 3c e 3d)
  // =====================================================================
  c = cap('Resposta');
  const fim = copia(tab), val = {};
  VARS.forEach(v => { val[v] = new F(0); });
  fim.labels.slice(0, ZR).forEach((v, r) => { val[v] = fim.rows[r][NV]; });
  const zOt = fim.rows[ZR][NV];
  const hlR = {}; for (let r = 0; r <= ZR; r++) hlR[r + ',' + NV] = 'ok';
  passos.push({ cap: c, titulo: 'Questão 3c: solução ótima', palco: duas({ t: fim, hl: hlR, titulo: 'Tabela final' }),
    texto: `${pedido('Questão 3c', 'Apresente a solução ótima (valores de x₁, x₂, x₃, s₁, s₂ e de Z).')}
      <p>A resposta está na coluna <b>b</b>, e não na linha Z: quem está na Base vale o b da sua linha, quem está fora vale 0.</p>
      <ul>${VARS.map(v => `<li>${nome(v)} = <b>${val[v].str()}</b></li>`).join('')}<li>Z = <b>${zOt.str()}</b></li></ul>
      <p class="concl">Foram ${it} iterações.</p>` });
  const termos = P.c.map((v, j) => `${v}×${val[VARS[j]].str()}`).join(' + ');
  passos.push({ cap: c, titulo: 'O que a resposta significa', palco: duas({ t: fim, hl: hlR, titulo: 'Tabela final' }),
    texto: `<p>Em português: aceitar por dia <b>${val.x1.str()} lotes de treinamento</b>, <b>${val.x2.str()} de transcodificação</b> e <b>${val.x3.zero ? 'nenhum' : val.x3.str()} de inferência</b>.</p>
      <p>As duas folgas valem 0: os dois recursos são usados até o fim.</p>
      <p>A receita é de ${zOt.str()} mil reais por dia.</p>
      <p>Uma conferência de dez segundos, jogando a resposta na função objetivo:</p>
      <p class="formula">${termos} = ${zOt.str()}</p>` });
  const y1 = fim.rows[ZR][3], y2 = fim.rows[ZR][4];
  const w1 = y1.mul(new F(P.b[0])), w2 = y2.mul(new F(P.b[1])), W = w1.soma(w2);
  passos.push({ cap: c, titulo: 'Questão 3d: o dual na tabela final',
    palco: duas({ t: fim, hl: { [ZR + ',3']: 'fator', [ZR + ',4']: 'fator', [ZR + ',' + NV]: 'ok' }, titulo: 'Tabela final' }),
    texto: `${pedido('Questão 3d', 'A partir da tabela final, extraia a solução ótima do problema dual e verifique o resultado por meio da igualdade Z* = W*.')}
      <p>A resposta do dual está na <b>linha Z, embaixo das folgas</b>:</p>
      <ul><li>y<sub>1</sub> = número embaixo de s<sub>1</sub> = <b>${y1.str()}</b></li><li>y<sub>2</sub> = número embaixo de s<sub>2</sub> = <b>${y2.str()}</b></li></ul>
      <p class="formula">W = ${P.b[0]}×${y1.str()} + ${P.b[1]}×${y2.str()} = ${w1.str()} + ${w2.str()} = ${W.str()}</p>
      <p class="concl">W* = Z* = ${W.fr()}. Bateu, então a conta está certa.</p>
      <p>O que é o dual, de onde vêm y<sub>1</sub> e y<sub>2</sub> e por que os dois valores batem é o assunto da próxima apresentação.</p>
      <p><a class="botao" href="dual.html">Continuar para o dual →</a></p>` });

  return { passos, capitulos };
};
