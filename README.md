# Simplex passo a passo

Material de estudo de programação linear: um problema de prova resolvido tela por tela, do
enunciado até a resposta. Cada tela faz uma coisa só e mostra onde olhar na tabela, qual conta
fazer e o que escrever.

O problema é o texto-base da Prova 1 de Otimização de Sistemas (Engenharia de Computação, PUC
Minas, 16/10/2026): uma empresa de computação em nuvem decide quantos lotes de três serviços
aceitar por dia para maximizar a receita, com dois recursos limitados.

**Abrir o site:** https://piique.github.io/simplex-passo-a-passo/

## O que tem aqui

| Página | Conteúdo |
|--------|----------|
| `index.html` | Enunciado, tabela de dados, índice das questões e um resumo das receitas |
| `simplex.html` | Do enunciado à solução ótima: tabela de dados, modelo, formas matricial e padrão, tabela inicial, as três iterações casa por casa e a leitura da resposta |
| `dual.html` | O problema dual: a ideia, a montagem, a interpretação, o gráfico (retas, região viável, vértices e função objetivo) e a ligação com a tabela final do simplex |

A apresentação do simplex cobre as questões 1 e 3 da prova. A do dual cobre as questões 2 e 4.

## Como usar

- **Próximo** e **Anterior**, ou as teclas `→` e `←`. No celular, dá para arrastar o quadro.
- **Passar sozinho** avança uma tela a cada poucos segundos, bom para projetar em aula.
- A faixa de **capítulos** no alto pula direto para um assunto.
- Na última tela do simplex, o botão **Próximo** vira **Continuar: o dual** e leva para a
  segunda apresentação. Na última tela do dual, ele volta ao início.
- Na apresentação do simplex, um botão troca **frações por decimais** (2/3 vira 0,6667), para
  acompanhar com a calculadora.
- O endereço muda a cada tela. `simplex.html#42` abre na tela 42 e `dual.html#c4` abre no
  capítulo 4. Acrescentar `?formato=decimal` antes do `#` já abre em decimais.

## Como abrir sem internet

Baixe o projeto (botão **Code**, opção **Download ZIP**), descompacte e abra o arquivo
`index.html` no navegador. Não precisa instalar nada.

## Estrutura

```
index.html          página inicial
simplex.html        apresentação 1
dual.html           apresentação 2
css/estilo.css      visual das três páginas
js/base.js          dados do problema, frações e as tabelas
js/apresentacao.js  motor das apresentações (telas, capítulos, teclado, endereço)
js/simplex.js       telas da apresentação do simplex
js/dual.js          telas da apresentação do dual e o gráfico
```

É um site estático, sem etapa de build e sem dependências.

## Para adaptar a outro problema

Os números do problema ficam em um único lugar, o objeto `P` de `js/base.js` (matriz `A`,
vetores `b` e `c`, nomes dos serviços e dos recursos).

As iterações do simplex são calculadas a partir desses números, com frações exatas, então elas
se refazem sozinhas quando `P` muda. Já os textos dos primeiros capítulos (enunciado e modelo)
e toda a apresentação do dual, incluindo as posições do gráfico, foram escritos para este
problema e precisam ser reescritos à mão.

## Como contribuir

Correções e melhorias são bem-vindas. Abra uma *issue* descrevendo o problema ou a ideia, ou
envie um *pull request*.

Algumas coisas que ainda faltam:

- uma apresentação para a questão 5 da prova (soluções básicas da forma padrão);
- outros problemas resolvidos do mesmo jeito.

## Licença

Pode usar, adaptar e redistribuir à vontade, inclusive em aula, desde que cite a fonte.

- **Código** (HTML, CSS e JavaScript): licença [MIT](LICENSE).
- **Textos e explicações**: licença
  [Creative Commons Atribuição 4.0 Internacional (CC BY 4.0)](https://creativecommons.org/licenses/by/4.0/deed.pt-br).

Como citar:

> Simplex passo a passo, de Pedro Vilaça. https://github.com/piique/simplex-passo-a-passo

O texto-base e o enunciado das questões vêm da prova da disciplina e não são cobertos por essas
licenças. Eles estão reproduzidos aqui com finalidade didática.

## Origem

O texto-base e o enunciado das questões são da prova da disciplina. As explicações foram
escritas por um aluno, para ajudar os próximos alunos.
