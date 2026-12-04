[← Índice](../../PADRONIZACAO_INDEX.md) · [← VALORES.md](VALORES.md)

# Interface — React / Tailwind / Acessibilidade

> **Escopo**: como a interface é construída em **React 19 + Tailwind 4 +
> TypeScript**: componentes, hooks, estado de tela, estilo, formulários, o diálogo,
> o arrastar e soltar, **acessibilidade** (o contrato, e não um acabamento), texto,
> e os estados de carregamento, vazio e erro. A tese é que **a interface decide
> como mostrar, nunca o que é permitido** — e que **o que a pessoa percebe é o
> contrato**: o que o leitor de tela anuncia, o que o teclado alcança e o que o
> contraste deixa ver.
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a regra
> normativa é o texto conceitual. **Os fatos sobre o código inicial foram medidos**
> e estão em [`docs/medicoes/03-baseline-acessibilidade.md`](../../medicoes/03-baseline-acessibilidade.md),
> com o roteiro para repetir **e os limites do que a medição consegue ver**
> (`jsdom` não calcula layout nem cor; leitor de tela e arrastar real não foram
> medidos). O **código** é em inglês; **textos da tela, comentários e
> documentação** são em português.
>
> **Documentos relacionados**: [`CONDICIONAIS.md`](CONDICIONAIS.md),
> [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md), [`VALIDACAO.md`](../qualidade/VALIDACAO.md),
> [`ERROS.md`](../qualidade/ERROS.md), [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md) e
> [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md).

Define o que um componente é e o que não é, como se organiza estado e estilo, o
que torna uma tela acessível **por construção**, e como isso é testado.

**Quando consultar:**

- Ao criar um componente, um hook de tela ou um primitivo de interface
- Ao escrever qualquer campo de formulário, botão, diálogo ou lista
- Ao mexer em cor, espaçamento, tema ou animação
- Ao tocar no arrastar e soltar
- Ao escrever um texto que a pessoa vai ler

---

## Premissas de Interface

| Tema | Regra neste projeto |
|---|---|
| Papel do componente | **apresenta**: recebe dados prontos e devolve eventos. Sem `fetch`, sem regra de negócio ([seção 1](#1-componente-é-só-apresentação)) |
| Arquivos | **um componente por arquivo**, **props em arquivo próprio**, export nomeado, `ref` como propriedade ([seção 2](#2-anatomia-de-um-componente)) |
| Estado | no lugar mais baixo que o usa; **o quadro tem um escritor só** (o reducer); contexto **só** para os casos de uso ([seção 4](#4-estado-de-tela-e-contexto)) |
| Estilo | **tokens semânticos** do tema e variantes tipadas; **nenhuma cor fixa** ([seção 5](#5-estilo-tokens-variantes-e-tema)) |
| Acessibilidade | **WCAG 2.2 AA** como critério de pronto, com **elementos nativos primeiro** e nome acessível em todo controle ([seção 6](#6-acessibilidade-o-contrato)) |
| Teclado | **tudo** que o mouse faz, o teclado faz; **arrastar nunca é o único caminho** ([seções 6 e 9](#9-arrastar-e-soltar)) |
| Formulários | rótulo associado, erro associado, **`noValidate`**, mensagens do projeto ([seção 7](#7-formulários-e-o-field)) |
| Diálogo | **um por tela**, aberto por id, com foco gerenciado ([seção 8](#8-o-diálogo)) |
| Texto | **português do Brasil**, em tabela de textos por tela, com `lang` correto ([seção 10](#10-texto-e-idioma)) |
| Estados | carregando, vazio e erro são **telas de verdade**, anunciadas ([seção 11](#11-carregando-vazio-e-erro)) |
| Automação | `axe-core` e consulta por papel nos testes; **o que a automação não vê** vai ao roteiro manual ([seção 13](#13-testes-de-interface)) |

---

## 1. Componente É Só Apresentação

Um componente **decide como mostrar**; **nunca** o que é permitido. Ele recebe
dados **já decididos** (por um hook, que chama um caso de uso) e devolve **eventos**.

```tsx
// CORRETO — recebe a cena e um callback; não sabe de rota, de servidor nem de regra
// presentation/scene/card/SceneCard.tsx
export const SceneCard = ({ scene, onOpen }: SceneCardProps) => (
  <button type="button" onClick={() => onOpen(scene.id)}>{scene.title}</button>
);

// ERRADO — o componente chama a API, decide se a mudança é permitida e guarda estado de negócio
// (é o que `Studio` e o `Modal` do código inicial fazem)
const Studio = () => {
  useEffect(() => { fetch(`${import.meta.env.VITE_API_URL}/scenes`).then(/* … */); }, []);
  const onDragEnd = (e) => { if (e.active.data.current.step !== e.over.data.current.step) dispatch(/* … */); };
};
```

**Regras:**

- **Nenhum componente importa `infrastructure`** nem chama `fetch`, `localStorage` ou
  `Date` ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#regra-de-dependência)). O que
  a tela precisa vem de um **hook** (`useBoard`), que chama um **caso de uso**.
- **Nenhuma regra de negócio no componente.** "Esta transição é permitida?" é
  `canMove` (domínio); o componente só **recebe** o resultado e mostra.
- **Nenhum condicional escondido no JSX** — `&&`, ternário e `return null` seguem
  [`CONDICIONAIS.md`](CONDICIONAIS.md#condicionais-no-jsx) (lista de zero ou um,
  tabela por `kind`, componente nulo).
- **O componente não conhece o formato do servidor**: ele recebe um tipo do domínio
  (`Scene`), e nunca o objeto cru da resposta.

**Por quê:** um componente que decide regra e fala com a rede só pode ser testado
com o servidor ligado, e cada mudança de regra obriga a mexer na tela. Separar faz
a tela ser **trocável** e a regra ser **testável sem renderizar nada**.

---

## 2. Anatomia de um Componente

Um componente tem **um arquivo**, e **suas props, outro**
([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#1-um-export-por-arquivo)).

```tsx
// presentation/scene/card/SceneCardProps.ts — o contrato de entrada, em arquivo próprio
export interface SceneCardProps {
  /** A cena exibida. */
  readonly scene: Scene;
  /** Chamado com o id da cena quando a pessoa a abre (clique ou teclado). */
  readonly onOpen: (id: SceneId) => void;
}

// presentation/scene/card/SceneCard.tsx — só renderiza
export const SceneCard = ({ scene, onOpen }: SceneCardProps) => { /* … */ };
```

**Regras:**

- **Função de componente e export nomeado.** Sem `export default`, sem `React.FC`,
  sem classe — a única classe é o limite de erro
  ([`ERROS.md`](../qualidade/ERROS.md#porta-2--a-última-rede-erro-que-ninguém-previu)).
- **`ref` é uma propriedade comum no React 19**: o componente que precisa expor o
  elemento declara `ref?: Ref<HTMLButtonElement>` nas props e o repassa. **Verificado:**
  funciona sem `forwardRef`, e é por isso que o `forwardRef` do `Button` e do `Input`
  do código inicial sai.
- **Props `readonly`, documentadas uma a uma** ([`DOCUMENTACAO.md`](DOCUMENTACAO.md)),
  com **eventos nomeados `onX`** que recebem **dados** (um id, um valor), e nunca o
  evento cru do navegador, a menos que a peça seja um primitivo de interface.
- **Variações são uma união, e não um punhado de booleanos.** `variant: 'default' |
  'destructive'` (por CVA, seção 5), e nunca `isPrimary`, `isDanger`, `isLarge` ao
  mesmo tempo — três booleanos têm oito combinações e só algumas fazem sentido.
- **`children` só onde a composição é o ponto** (um cartão, um diálogo); uma peça
  que renderiza sempre a mesma coisa não aceita `children`.
- **Nada de `...rest` jogado no DOM** sem tipo: só os **primitivos de interface**
  (`Button`, `Input`) repassam atributos nativos, e com o tipo certo
  (`ComponentProps<'button'>`).
- **Sem `style` em linha**, salvo geometria **dinâmica** que só existe em execução
  (a translação do arrastar). Todo o resto é classe.
- **`key` de lista é o id do domínio**, nunca o índice
  ([`VALORES.md`](VALORES.md#3-ids-como-tipos-de-valor)).

---

## 3. Hooks

Um hook é **uma peça**, em arquivo próprio, com nome `useAlgo`. Ele é onde a tela
**liga** os casos de uso ao estado — e nunca devolve JSX.

- **Um hook, uma responsabilidade.** `useBoard` liga carregar + estado + mover;
  `useSceneDetail` liga o formulário; nenhum faz as duas coisas.
- **Devolve um objeto tipado** (`{ state, moveScene, reload }`), não uma tupla de
  quatro posições: o nome documenta o uso.
- **Chama casos de uso, e não adaptadores**: ele pega os casos de uso do contexto
  (`useUseCases`) e os conecta ao estado.
- **Os efeitos seguem [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)**: o efeito só
  **sincroniza** (carga inicial, assinatura) e cancela ao desmontar; a ação nasce
  no manipulador do evento.
- **Callbacks estáveis para peças memoizadas**
  ([`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#1-sem-renderização-desnecessária)):
  o hook devolve funções com identidade estável.
- **`useMemo` e `useCallback` só com motivo medido**: memoização por hábito é custo
  e ruído. Se o React Compiler for adotado
  ([`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#como-se-decide-uma-biblioteca)),
  a maior parte some.

---

## 4. Estado de Tela e Contexto

Estado mora **no lugar mais baixo que o usa**, e cada dado tem **um dono**.

| Estado | Dono | Mecanismo |
|---|---|---|
| Dados do servidor (cenas, produções) e operações pendentes | o quadro | **reducer** de `useBoard`, o **único escritor** ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#5-atualização-otimista-e-o-desfazer)) |
| Qual cena está aberta no diálogo | o quadro | `useState<SceneSelection>`, e **o diálogo é derivado dele** |
| Valores de um formulário | o hook do formulário | `useState` local; descartado ao fechar |
| Aberto/fechado de algo puramente visual | o componente | `useState` local |
| Casos de uso | a composição | **contexto** (`UseCasesContext`) |

**Regras:**

- **Nenhum dado duplicado.** Se `isOpen` pode ser calculado de `selectedScene`, não
  existe um segundo `useState` para ele — dois estados que "têm de andar juntos"
  desandam.
- **A ausência de seleção é um valor** (`noSceneSelected`), e nunca `undefined`
  ([`VALORES.md`](VALORES.md#8-ausência-como-tipo-nunca-como-valor-mágico)): o
  código inicial guarda a produção selecionada como `Production | null` e a "limpa"
  com `undefined`.
- **Contexto só para os casos de uso** (e, se preciso, a porta de log). **Não** é
  "estado global de conveniência": um contexto que muda renderiza **todos** os seus
  consumidores, e o valor dele tem identidade estável.
- **Sem *prop drilling* de mais de dois níveis**: resolve-se por **composição**
  (passar o elemento pronto como `children`), e não por mais um contexto.
- **O contexto não tem valor padrão que funcione**: sem o provedor, o hook falha com
  mensagem clara ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#7-raiz-de-composição-única)).
- **Estado do React nunca é mutado**: o reducer devolve um valor novo
  ([`VALORES.md`](VALORES.md#7-coleções-imutáveis-em-superfície-pública)).

---

## 5. Estilo: Tokens, Variantes e Tema

O estilo usa **Tailwind 4**, com **tokens semânticos** definidos **uma vez** no tema
(`presentation/styles/theme.css`) e **variantes tipadas** por componente.

```tsx
// CORRETO — token semântico: o tema decide a cor
<div className="rounded-lg border border-border bg-secondary text-foreground" />

// ERRADO — cor fixa fora dos tokens (o `Card` do código inicial: bg-[#232329], text-white, text-zinc-400…)
<div className="bg-[#232329] text-white" />
```

**Regras:**

- **Nenhuma cor fixa**: nada de `bg-[#…]`, `text-white`, `text-zinc-*`, `bg-red-*`. O
  código inicial tem **11 ocorrências** (todas em `Card`) que **ignoram o tema**: se o
  tema mudar, o cartão não muda junto, e o contraste que alguém validou nos tokens
  deixa de valer. Toda cor sai de um token.
- **Variantes por CVA, em arquivo próprio** (`buttonVariants.ts`), e o `cn()` (que
  junta classes e resolve conflito) é o **único** jeito de compor classes.
- **Valores arbitrários (`w-[…]`, `p-[…]`) são exceção justificada**; a escala do
  tema cobre o resto.
- **Um conceito de cor por token**, com par `x`/`x-foreground`, e **todo par declara
  o contraste** abaixo do qual não pode cair.
- **O foco é visível, sempre** (`focus-visible:ring-2`): `outline-none` sem
  substituto é proibido.
- **`motion-reduce`** em toda animação e transição que se mova
  ([seção 12](#12-layout-responsividade-e-movimento)).

### O tema e o contraste (medido)

O aplicativo usa **só o tema escuro** (`class="dark"` fixo no `<html>`). Os tokens
foram medidos contra a WCAG 2.2 (texto ≥ 4,5:1; componente de interface ≥ 3:1):

| O que | Razão | Resultado |
|---|---|---|
| Texto, contador, botões e anel de foco (escuro) | de 5,70 a 19,09 | **passam** |
| **Borda de coluna e de campo** (`border`/`background`, escuro) | **1,37** | **falha** (mínimo 3) |
| Contador e botão destrutivo (claro) | 4,34 e 3,59 | **falham** (mínimo 4,5) |
| Borda (claro) | 1,23 | **falha** (mínimo 3) |

**Regras do tema:**

- **A borda que identifica um campo ou uma coluna tem ≥ 3:1** contra o fundo
  (WCAG 1.4.11). O token `border` atual (1,37) serve de divisória decorativa, e **não**
  de limite de um campo: o campo usa um token próprio (`--color-input-border`) com
  contraste ≥ 3.
- **Um tema só é oferecido se todos os seus pares passam.** O tema claro do código
  inicial nunca é aplicado e **falha em três pares**: ou é corrigido e testado, ou
  **sai** — decisão registrada em [`DECISOES.md`](../fundamentos/DECISOES.md).
  Recomendação: **dois temas**, escolhidos por `prefers-color-scheme`, com todos os
  pares verificados.
- **O contraste é testado a partir dos tokens** (um teste calcula a razão de cada
  par declarado e falha abaixo do mínimo), porque o `jsdom` não vê cor — é o único
  jeito de a regra não depender de olho humano.
- **Informação nunca só por cor**: uma etapa, um erro ou um estado pendente também
  têm texto ou ícone ([seção 6](#6-acessibilidade-o-contrato)).

---

## 6. Acessibilidade: o Contrato

O critério de pronto é **WCAG 2.2 nível AA**. A acessibilidade **não é um
acabamento**: é o que torna a tela utilizável por quem não usa mouse, não enxerga a
tela, ou usa zoom — e é o que **a árvore de acessibilidade** (papéis, nomes e
estados) diz sobre o que está na tela, a mesma que os testes consultam
([`TESTES.md`](../qualidade/TESTES.md#6-nunca-teste-detalhes-de-implementação)).

**O código inicial, medido:**

| Verificação | Resultado |
|---|---|
| Violações do `axe` no quadro / no diálogo aberto | **2** / **5** |
| Campos de texto **sem rótulo** no diálogo (`label`, crítica) | **5** |
| Seletor de status **sem nome** (`select-name`, crítica) | **1** |
| Botões de ícone **sem nome** (`button-name`, crítica) | 1 no quadro, 2 no diálogo |
| `lang` do documento | **`en`**, com conteúdo em português |
| `<h1>` na página | **2** |
| **Enter e Espaço no cartão** abrem o diálogo? | **não**: só o clique |
| Instruções do leitor de tela para arrastar | **em inglês**, e **anunciam um recurso que não existe** (não há sensor de teclado) |
| Foco ao fechar o diálogo com Esc | volta ao cartão (**bom**) |

### Regras

**a) Elementos nativos primeiro.** `<button>`, `<a>`, `<label>`, `<input>`,
`<select>`, `<form>`, `<nav>`, `<main>`, `<header>`, `<ul>`/`<li>` trazem papel,
teclado e foco **de graça**. Um `<div role="button">` precisa de tudo isso à mão —
e o cartão do código inicial não tem: o clique abre o diálogo, mas **Enter e
Espaço não** (verificado). Uma peça clicável é um **`<button type="button">`**.

**b) Todo controle tem nome acessível.** O nome vem, nesta ordem, de: um `<label>`
associado, o próprio texto do elemento, ou `aria-label` (para botões **só de
ícone**). O código inicial tem 5 campos sem rótulo, um seletor sem nome e 3 botões
de ícone sem nome.

```tsx
// CORRETO — o ícone tem nome, e o ícone em si é decorativo (aria-hidden)
<Button variant="outline" size="icon" aria-label="Voltar para as produções">
  <ArrowLeftIcon aria-hidden="true" />
</Button>

// ERRADO — um botão que o leitor de tela anuncia só como "botão"
<Button variant="outline" size="icon"><ArrowLeftIcon /></Button>
```

**c) Teclado: tudo que o mouse faz, o teclado faz.** Ordem de foco = ordem visual;
nenhum `tabindex` positivo; nenhuma armadilha de foco (exceto o diálogo, que **deve**
prender o foco). O **arrastar tem alternativa de ponteiro único** e de teclado
(WCAG 2.5.7): ver [seção 9](#9-arrastar-e-soltar).

**d) Nome, papel e estado são verdade.** `aria-*` só onde o elemento nativo não diz
o suficiente, e **sempre coerente** com o que a tela faz: o código inicial anuncia
"pressione Espaço para pegar" sem que o Espaço faça isso. **Um `aria-*` que mente é
pior que nenhum.**

**e) Idioma.** `<html lang="pt-BR">`. O `lang="en"` do código inicial faz o leitor de
tela pronunciar o português com a voz do inglês (WCAG 3.1.1).

**f) Marcos e títulos.** Uma página tem **um** `<h1>`; os níveis **só descem de um em
um** (o diálogo do código inicial pula de `h1` para `h3`/`h4`). `<header>`, `<nav>` e
`<main>` existem, e todo conteúdo está dentro de um marco.

**g) Mudanças que a pessoa não vê são anunciadas.** Uma cena que muda de coluna, um
erro que aparece, uma coluna que termina de carregar: a tela usa
`role="status"` (informação) ou `role="alert"` (erro — o componente
`ErrorMessages`, [`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)),
**e só uma vez**: uma região viva que se repete em cada render vira ruído.

**h) Foco gerenciado.** Abrir o diálogo move o foco **para dentro**; fechá-lo o
**devolve** a quem o abriu (verificado: a biblioteca de diálogo o faz, e o foco
voltou ao cartão). **Depois de uma falha de envio**, o foco vai ao **primeiro campo
inválido**; **depois de criar uma cena**, ao novo cartão. Nenhum foco é "perdido"
no `<body>`.

**i) Não depender só de cor, forma ou posição.** Um estado pendente, um erro e uma
etapa têm **texto ou ícone com nome**, além da cor.

**j) Alvos e movimento.** Alvo de toque/clique ≥ 24×24 px CSS (WCAG 2.5.8); animação
respeita `prefers-reduced-motion`; nada pisca mais que 3 vezes por segundo.

**k) Estados desabilitados.** `disabled` tira o controle da ordem de foco; um botão
**desabilitado enquanto pendente** pode perder o foco que o leitor de tela estava
usando — quando o foco importa, usa-se `aria-disabled` com o clique ignorado, em vez
de `disabled`.

### Quem verifica o quê

| Camada de verificação | Pega | Não pega |
|---|---|---|
| **Lint estático** (`eslint-plugin-jsx-a11y`) | `<img>` sem `alt`, rótulo ausente, `onClick` em `div` sem teclado, `role` inválido, `aria-*` inexistente — **no código, antes de rodar** | o que só existe em execução |
| **`axe-core` nos testes** | nome, rótulo, papel, estrutura, `lang`, ordem de títulos, na **árvore renderizada** | contraste e layout (**o `jsdom` não os calcula**); **só uma parte** dos problemas |
| **Teste de contraste nos tokens** | razões abaixo do mínimo | contraste de uma composição real |
| **Teste de teclado** (`user-event`) | o que o teclado alcança e aciona | a experiência num navegador real |
| **Roteiro manual** | leitor de tela, zoom 200% e reflow, arrastar real, foco visível, movimento reduzido | — |

**O `axe` passando não é "acessível".** É um piso. O roteiro manual
([seção 13](#13-testes-de-interface)) é parte do pronto.

---

## 7. Formulários e o `Field`

Todo campo é um **`Field`**: **uma peça** que liga o rótulo, o controle, a dica e os
erros por **identificadores**, num ponto só. Ninguém escreve `htmlFor`,
`aria-describedby` e `aria-invalid` à mão.

```tsx
// presentation/ui/field/FieldProps.ts
export interface FieldProps {
  /** O rótulo visível; também é o nome acessível do controle. */
  readonly label: string;
  /** Mensagens de erro do campo (`fieldErrors`); lista vazia quando está tudo certo. */
  readonly errors: readonly string[];
  /** O controle, recebendo os atributos de ligação já prontos. */
  readonly children: (control: FieldControlProps) => ReactElement;
}

// presentation/ui/field/Field.tsx — a ÚNICA peça que conhece `useId`, `htmlFor` e `aria-*` de formulário
export const Field = ({ label, errors, children }: FieldProps) => {
  const id = useId();                                          // verificado: gera "«r8»"; o rótulo associa o campo
  const errorIds = errors.map((_error, index) => `${id}-error-${index}`);
  return (
    <div>
      <label htmlFor={id}>{label}</label>
      {children({ id, 'aria-describedby': errorIds.join(' ') || undefined, 'aria-invalid': errors.length > 0 })}
      <ErrorMessages ids={errorIds} messages={errors} />
    </div>
  );
};
```

> O `Field` do projeto não tem `hints` (a dica de um campo): nenhum campo precisa dela hoje, e uma
> peça sem uso não nasce. Quando um campo precisar, a dica entra como uma lista de zero ou um item,
> ligada ao controle por `aria-describedby`, como os erros.

**Regras:**

- **O rótulo é um `<label>` associado**, e não um `<h4>` ao lado: o código inicial usa
  um título onde devia haver um rótulo, e por isso **5 campos e 1 seletor não têm
  nome** (`getByLabelText` não os encontra, verificado). Placeholder **não** é rótulo.
- **O erro é ligado ao campo** (`aria-describedby` + `aria-invalid`) **e** anunciado
  (`role="alert"`). O texto vem da tabela de regras
  ([`VALIDACAO.md`](../qualidade/VALIDACAO.md)); a interface **não escreve mensagem
  de erro**.
- **O formulário usa `<form onSubmit>` e `noValidate`.** Enter envia; o botão de
  envio é `type="submit"` e os demais `type="button"`. O `noValidate` desliga o balão
  **nativo** (que aparece no idioma do navegador), sem desligar os atributos
  (`required`, `maxLength`, `min`) que o teclado e o leitor de tela usam.
- **Validar ao enviar e ao sair do campo**, nunca enquanto a pessoa ainda digita
  pela primeira vez ([`VALIDACAO.md`](../qualidade/VALIDACAO.md#7-mensagens-de-erro-acionáveis)).
- **Depois de um envio inválido, o foco vai ao primeiro campo inválido**, e um
  resumo (`role="alert"`) diz quantos campos precisam de correção.
- **Controlado, e com valor sempre definido.** Um campo é controlado
  (`value` + `onChange`) e nunca alterna entre `undefined` e texto.
- **O seletor de etapa oferece só o que é permitido** (a etapa atual e a seguinte,
  [`CONDICIONAIS.md`](CONDICIONAIS.md)), e a lista vem **do domínio**, não de uma
  tabela repetida na tela.
- **`autoComplete`, `inputMode` e `type` corretos** em cada campo
  (`inputMode="numeric"` para o episódio).
- **Um clique de "Salvar" só envia uma vez**: o botão **não duplica** o envio, e o
  caso de uso é seguro por si
  ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#4-ordem-das-escritas-e-duplo-envio)).

---

## 8. O Diálogo

Há **um diálogo por tela**, e ele é **derivado** da seleção: abrir é
`select(id)`, fechar é `select(none)`. **Não** há um diálogo por cena
([`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#1-sem-renderização-desnecessária):
100 cenas, 100 diálogos montados).

A biblioteca de diálogo do projeto (`@headlessui/react`) traz o essencial — **verificado**:
`role="dialog"`, `aria-modal="true"`, e o foco **volta** a quem abriu ao fechar com
Esc. A peça `ui/dialog` é um invólucro **sem conteúdo do projeto**:

- **O título é parte do contrato** (`DialogTitle`), com o nível correto na
  hierarquia (não pula de `h1` para `h4`).
- **Fechar por Esc, pelo botão "Fechar" (com nome) e, quando fizer sentido, por
  clique fora**; **nunca** só por um deles.
- **Foco inicial no primeiro campo** (ou no primeiro campo inválido, na reabertura
  com erro).
- **Descartar alterações pendentes pede confirmação**, e a confirmação também é
  acessível.
- **Aberto durante uma gravação**, o diálogo **permanece** e mostra "Salvando…"
  (`role="status"`); só fecha quando a gravação é confirmada
  ([`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)).
- **O fundo é inerte** enquanto o diálogo está aberto (a biblioteca o faz;
  `aria-modal` é a declaração).

---

## 9. Arrastar e Soltar

O arrastar é a **interação central** do quadro e a mais fácil de tornar inacessível.
Duas regras mandam: **(1)** arrastar **nunca é o único caminho** (WCAG 2.5.7,
*Dragging Movements*) e **(2)** o que o aplicativo **anuncia** tem de ser verdade.

**O código inicial, medido:** só há o sensor de **ponteiro**; o cartão é focável
(`tabindex="0"`) e anuncia `aria-roledescription="draggable"`, e a biblioteca emite
instruções — **em inglês** — de que "para pegar o item, pressione a barra de
espaço". **Não há sensor de teclado**, então a instrução **descreve um recurso que
não existe**, e Enter/Espaço no cartão não fazem nada.

### Regras

- **Alternativa de ponteiro único**: o diálogo da cena oferece a **lista de etapas**, com a atual
  e a seguinte, e o botão "Salvar" move a cena. Quem não consegue arrastar — por motor, por tela
  de toque difícil ou por tecnologia assistiva — completa a mesma tarefa **sem arrastar**. A
  reordenação na mesma coluna ("Mover para cima" / "Mover para baixo") não tem essa alternativa: só
  se faz arrastando, com o ponteiro ou com o teclado.
- **Sensor de teclado** além do de ponteiro, de modo que o arrastar também se faça
  com as setas. A instrução do leitor de tela **passa a ser verdadeira**.
- **A "alça" é separada do cartão.** O cartão é um `<button>` que **abre** o
  detalhe; o arrastar nasce de uma **alça** própria (um botão com nome "Arrastar
  cena …"). Assim Enter abre, e Espaço/setas movem — sem os dois competirem pelo mesmo
  elemento.
- **Todos os anúncios em português**, escritos na tabela de textos
  ([seção 10](#10-texto-e-idioma)), e **dizem o resultado**:

  ```ts
  // presentation/board/dnd/announcements.ts — os anúncios do `dnd-kit` em português
  export const announcements: Announcements = {
    onDragStart: ({ active }) => `Pegou a cena ${titleOf(active.id)}.`,
    onDragOver: ({ over }) => `Sobre a coluna ${labelOf(over?.id)}.`,
    onDragEnd: ({ over }) => `Cena solta em ${labelOf(over?.id)}.`,
    onDragCancel: () => 'Arrastar cancelado. A cena voltou ao lugar.',
  };
  ```

- **O resultado de uma soltura é anunciado**: movida, recusada (por que), ou "não foi
  possível gravar" ([`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)).
- **Uma soltura inválida é recusada sem alarme** (a cena volta; o motivo é anunciado),
  porque é um resultado esperado, e não uma falha do sistema.
- **A coluna não tem estado próprio.** O "piscar" do código inicial vem de
  `useState` + `useEffect` dentro de `Column` que desabilitam o alvo conforme o
  `over` — e desabilitar o alvo muda o `over`, que reabilita o alvo. A coluna
  **deriva** "é um destino permitido?" **da regra do domínio** (`canMove`) e da cena
  que está sendo arrastada, **por props**.
- **O arrastar é uma peça nossa**, por trás de `presentation/board/dnd/`
  (`toDropTarget`, sensores, anúncios): a biblioteca **pode ser trocada** sem mexer
  no resto (critério 6 de
  [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#como-se-decide-uma-biblioteca)).

### A biblioteca (avaliada)

Verificado no registro em 2026-11-27:

| Biblioteca | Versão | Última publicação | Observação |
|---|---|---|---|
| `@dnd-kit/core` (em uso) | 6.3.1 | dez/2024 | estável; traz teclado e anúncios; **sem publicações há 11 meses** |
| `@dnd-kit/sortable` | 10.0.0 | dez/2024 | para a **reordenação dentro da coluna** (nova funcionalidade); mesma geração do `core` |
| `@dnd-kit/react` | 0.5.3 | out/2026 | a nova geração; **ativa, mas ainda pré-1.0** |
| `@hello-pangea/dnd` | 18.0.1 | fev/2025 | acessível por padrão; mais opinativa |
| `@atlaskit/pragmatic-drag-and-drop` | 4.0.0 | nov/2026 | ativa; foco em desempenho, não em acessibilidade pronta |

**Decisão:** manter `@dnd-kit/core` **sozinho**. O `@dnd-kit/sortable` foi avaliado e não foi
adotado: ele calcula o lugar de uma cena na lista, e esse cálculo já é do domínio
(`placeInSlot`, com `columnDropTarget` e `sceneDropTarget`); o `core` dá o ponteiro, o teclado e os
anúncios. O risco de estar parada é contido por ficar **atrás de uma peça nossa** (`BoardDnd`).
Reavaliar `@dnd-kit/react` quando chegar à 1.0. A decisão está em
[`DECISOES.md`](../fundamentos/DECISOES.md), com a alternativa descartada.

**Por quê:** o arrastar é, para muita gente, **a única parte do aplicativo que
importa** — e é também onde "funciona no mouse" mais esconde um recurso que não
existe para o resto.

---

## 10. Texto e Idioma

O produto é em **português do Brasil**. O texto que a pessoa lê **não está
espalhado no JSX**: vive numa **tabela de textos por tela**, em arquivo próprio.

```ts
// presentation/scene/detail/sceneDetailCopy.ts — todos os textos do diálogo, num lugar só
export const sceneDetailCopy = {
  title: 'Detalhes da cena',
  save: 'Salvar',
  saving: 'Salvando…',
  close: 'Fechar',
  advance: 'Avançar para a próxima etapa',
} as const;
```

**Regras:**

- **Nenhum texto visível digitado no JSX** (exceto o que é só marcação). O texto
  vem da tabela da tela. Assim: o idioma tem **um** lugar para mudar; o teste
  **importa** o texto (`sceneDetailCopy.save`) em vez de repeti-lo; e nenhum
  componente decide a redação.
- **`<html lang="pt-BR">`** e `lang` em qualquer trecho em outro idioma.
- **Frase, e não rótulo seco**: o botão diz **o que acontece** ("Salvar cena"), e
  não "OK". Texto de erro **descreve e orienta**
  ([`VALIDACAO.md`](../qualidade/VALIDACAO.md#7-mensagens-de-erro-acionáveis)).
- **Capitalização de frase** ("Detalhes da cena"), sem CAIXA ALTA no texto (a
  transformação visual é do estilo, e o leitor de tela lê o texto como está).
- **Datas e números** formatados pela apresentação
  ([`VALORES.md`](VALORES.md#66-exibir-o-instante-com-intl)), em `pt-BR`.
- **Sem jargão técnico** ("erro 500", "payload", "JSON"): o texto é para quem usa.
- **Se houver um segundo idioma**, a tabela de textos vira a fronteira da tradução
  — e a decisão entra em [`DECISOES.md`](../fundamentos/DECISOES.md) (e muda a regra
  de [`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)).

---

## 11. Carregando, Vazio e Erro

**Carregando, vazio e erro são telas**, não ausência de tela. O estado de um
carregamento é **sempre** a união `RemoteData`
([`CONDICIONAIS.md`](CONDICIONAIS.md#3-tabela-por-kind-despacho-exaustivo-sobre-união-discriminada)),
e **cada variante tem a sua peça**, com a semântica certa:

| Estado | O que a pessoa vê | O que o leitor de tela recebe |
|---|---|---|
| `loading` | um esqueleto com a forma do conteúdo (não um ícone girando solto) | `aria-busy="true"` na região, e `role="status"` com "Carregando cenas…" |
| `success` com itens | o conteúdo | — |
| `success` sem itens | a coluna **diz** que está vazia ("Nenhuma cena nesta etapa") | texto normal, **sem** região viva |
| `failure` | a mensagem de erro e **"Tentar de novo"** (quando `retryable`) | `role="alert"`; o botão tem nome |
| `idle` | nada que pareça carregando | — |

**Regras:**

- **O código inicial não exibe erro de carregamento nenhum** (`state.error` nunca é
  lido): quando `/scenes` falha, a tela fica vazia sem aviso. Aqui, a falha **sempre**
  chega à tela ([`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)).
- **"Vazio" não é "carregando" nem "erro".** Uma coluna sem cenas é um fato, e a
  interface o diz — três booleanos (`isLoading`, `hasError`, `isEmpty`) têm oito
  combinações, e só quatro significam algo.
- **O esqueleto mantém o espaço** do conteúdo, para a página **não pular** quando ele
  chega (estabilidade de layout).
- **Uma operação pendente é visível** (a cena movida e ainda não confirmada tem marca
  e texto alternativo), e some quando confirma ou falha
  ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#5-atualização-otimista-e-o-desfazer)).

---

## 12. Layout, Responsividade e Movimento

- **O quadro rola na horizontal**, com colunas de largura mínima; o conteúdo **de
  cada coluna** rola na vertical. A rolagem **é alcançável por teclado** (a região
  rolável é focável, com nome).
- **Mobile primeiro**: os estilos base valem para a tela estreita, e os
  `sm:`/`md:` acrescentam. Nada força rolagem horizontal **da página** em 320 px
  (a rolagem horizontal é **do quadro**).
- **Zoom até 200%** e **texto aumentado** não podem cortar nem sobrepor conteúdo
  (WCAG 1.4.4 e 1.4.10) — verificado **à mão**, no roteiro.
- **Movimento**: toda transição que se move usa `motion-safe:` ou `motion-reduce:`, e
  o arrastar não depende de animação para ser compreendido.
- **Sem layout que dependa de hover**: tudo que aparece ao passar o mouse também
  aparece ao receber foco.
- **Orientação**: nada trava o aparelho em retrato ou paisagem.

---

## 13. Testes de Interface

A regra de **como escrever** está em
[`TESTES.md`](../qualidade/TESTES.md#6-nunca-teste-detalhes-de-implementação); aqui
fica **o que cada teste de interface prova**. A consulta é **sempre** por papel,
rótulo ou texto — a mesma árvore de acessibilidade que a pessoa usa.

| Teste | Prova |
|---|---|
| `axe` em cada tela e em cada estado (quadro, diálogo aberto, erro, vazio, carregando) | **zero violações** (com a regra de contraste desligada no `jsdom`) |
| Rótulo de todo campo | `getByLabelText` encontra cada campo do diálogo (hoje, 0 de 5) |
| Nome de todo botão de ícone | `getByRole('button', { name })` encontra voltar e fechar |
| Teclado: abrir o cartão | **Enter** e **Espaço** abrem o diálogo (hoje, nenhum abre) |
| Teclado: alternativa ao arrastar | "Avançar para a próxima etapa" completa o movimento **sem arrastar** |
| Teclado: arrastar | o sensor de teclado inicia, move e solta, e o resultado é anunciado em português |
| Foco | abrir leva o foco ao diálogo; fechar o devolve ao cartão; um envio inválido leva ao primeiro campo inválido |
| `lang` e títulos | `lang="pt-BR"`, um `<h1>`, níveis sem salto |
| Erro | aparece junto ao campo, com `role="alert"`, ligado por `aria-describedby`, **sem** o valor digitado |
| Carregando/vazio/falha | cada estado tem sua semântica (`aria-busy`, `status`, `alert`) |
| **Contraste dos tokens** | todo par declarado passa o mínimo (texto 4,5; componente 3) |
| `noHardCodedColors` (arquitetura) | nenhuma `bg-[#…]`, `text-white` ou `*-zinc-*` em `src/` |
| Lint `jsx-a11y` | sem violações no código |

### O que a automação não vê (roteiro manual, no PR)

O `axe` e os testes encontram **uma parte** dos problemas. Antes de aprovar uma
mudança de interface, **uma pessoa**:

1. **Navega só pelo teclado** (Tab, Shift+Tab, Enter, Espaço, setas, Esc): alcança
   tudo, o foco é visível, nada prende.
2. **Usa um leitor de tela** (NVDA, VoiceOver ou Orca) numa tarefa completa — mover
   uma cena, editar, criar — e confere que os anúncios fazem sentido, **em
   português**.
3. **Dá zoom de 200%** e redimensiona para 320 px: nada se corta nem se sobrepõe.
4. **Ativa "reduzir movimento"** no sistema: nada se mexe sem necessidade.
5. **Confere o contraste real** nos dois temas, olhando.
6. **Arrasta de verdade**, com mouse e com toque, e confere o resultado e o
   anúncio.

O resultado vai na descrição do PR, com o navegador, o sistema e o leitor de tela
usados — um teste manual sem ambiente não é reprodutível.

### Ferramentas (avaliadas, verificadas no registro em 2026-11-27)

| Ferramenta | Para quê | Veredito |
|---|---|---|
| **`axe-core`** 4.14.1 | auditoria automática da árvore renderizada | **Adotar**, chamado por um **auxiliar próprio** (`expectNoViolations`) em `tests/` |
| `eslint-plugin-jsx-a11y` 6.10.2 | verificação **estática** de JSX | **Adotar**: pega rótulo ausente e `onClick` sem teclado antes de rodar; compatível com o ESLint 9 |
| `vitest-axe` 0.1.0 | invólucro do `axe` para o Vitest | **Não**: última publicação em janeiro de 2025, versão 0.x; o auxiliar próprio são poucas linhas |
| `jest-axe` 11.0.0 | o mesmo, para o Jest | **Não**: é do Jest |
| `@axe-core/playwright` 4.14.1 | `axe` num navegador real | **Se** o Playwright for adotado ([`TESTES.md`](../qualidade/TESTES.md#3-tipos-de-teste)): aí o contraste e o layout reais entram |

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Componente que chama `fetch` ou decide regra (o `Studio`) | o hook chama o caso de uso; o componente apresenta (seção 1) |
| `forwardRef`, `React.FC`, `export default` | `ref` como propriedade; função nomeada (seção 2) |
| Três booleanos de variante (`isPrimary`, `isDanger`) | uma união (`variant`) (seção 2) |
| `key={index}` | o id do domínio (seção 2) |
| Estado duplicado (`isOpen` e `selectedScene`) | derivar um do outro (seção 4) |
| `undefined`/`null` como "nada selecionado" | um valor próprio (`noSceneSelected`) (seção 4) |
| Contexto como estado global de conveniência | contexto só para os casos de uso (seção 4) |
| Cor fixa fora dos tokens (`bg-[#232329]`, `text-white`) | token semântico (seção 5) |
| `outline-none` sem substituto de foco | `focus-visible:ring-2` (seção 5) |
| Borda de campo com contraste 1,37:1 | token de borda de campo ≥ 3:1 (seção 5) |
| Tema oferecido com pares que não passam | corrigir e testar, ou remover (seção 5) |
| `<div role="button">` / `onClick` em elemento não interativo | `<button type="button">` (seção 6) |
| Campo sem rótulo; `<h4>` no lugar de `<label>` | `<label>` associado, pelo `Field` (seções 6 e 7) |
| Botão de ícone sem `aria-label` | nome acessível; ícone `aria-hidden` (seção 6) |
| `lang="en"` com conteúdo em português | `lang="pt-BR"` (seção 6) |
| Dois `<h1>`; níveis de título pulando | um `<h1>`; níveis em sequência (seção 6) |
| `aria-*` que anuncia o que não existe | só o que é verdade (seção 6) |
| Enter/Espaço que não fazem o que o clique faz | o teclado faz tudo que o mouse faz (seção 6) |
| `disabled` num botão cujo foco importa | `aria-disabled` com o clique ignorado (seção 6) |
| Erro só em cor, ou só visual | texto + `role="alert"` + `aria-describedby` (seções 6 e 7) |
| Balão de validação nativo | `noValidate` e mensagens do projeto (seção 7) |
| Um diálogo por item | um diálogo por tela, derivado da seleção (seção 8) |
| Arrastar como único meio de mover | alternativa de ponteiro único e de teclado (seção 9) |
| Instruções em inglês; anúncios que mentem | anúncios em português, verdadeiros (seção 9) |
| Estado próprio na coluna para o "alvo permitido" | derivar da regra do domínio, por props (seção 9) |
| Texto digitado no JSX | tabela de textos por tela (seção 10) |
| Falha de carregamento sem tela | `failure` com mensagem e "Tentar de novo" (seção 11) |
| Esqueleto que muda o layout ao chegar | esqueleto com a forma do conteúdo (seção 11) |
| Animação sem `motion-reduce` | `motion-safe:`/`motion-reduce:` (seção 12) |
| Aprovar só com o `axe` verde | `axe` + roteiro manual (seção 13) |

---

## Checklist

Antes de abrir um PR que mexe em interface:

- [ ] O componente só apresenta: nenhuma chamada de rede, nenhuma regra de negócio?
- [ ] Um componente por arquivo, props em arquivo próprio, export nomeado, `ref` como propriedade?
- [ ] O estado está no lugar mais baixo que o usa, sem dado duplicado, e a "ausência" é um valor?
- [ ] Todas as cores saem de tokens, e o foco é visível?
- [ ] A borda de campo/coluna passa 3:1, e todo par de tema declarado passa o mínimo?
- [ ] Toda peça clicável é um `<button>`/`<a>`, e Enter e Espaço fazem o que o clique faz?
- [ ] Todo controle tem nome acessível (rótulo associado, texto ou `aria-label`)?
- [ ] Os campos usam o `Field`, com erro ligado por `aria-describedby` e anunciado?
- [ ] O formulário usa `noValidate`, e o foco vai ao primeiro campo inválido?
- [ ] `<html lang="pt-BR">`, um `<h1>`, níveis de título em sequência, e conteúdo dentro de marcos?
- [ ] Mudanças invisíveis (movida, erro, carregada) são anunciadas uma vez?
- [ ] O arrastar tem alternativa de ponteiro único e de teclado, e os anúncios estão em português e são verdadeiros?
- [ ] Há um só diálogo por tela, com foco gerenciado (entra, prende, volta)?
- [ ] Nenhum texto visível digitado no JSX; tudo vem da tabela de textos?
- [ ] Carregando, vazio e erro têm telas próprias e semântica própria?
- [ ] Toda animação respeita `motion-reduce`?
- [ ] O `axe` não acusa violação, o lint `jsx-a11y` passa, e o roteiro manual foi feito e registrado no PR?
- [ ] Este documento descreve o estado atual (não o de quando nasceu)?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| **WCAG 2.2 AA** como critério de pronto | acessibilidade "quando der" | o diálogo do código inicial tem 8 elementos com problema crítico e um recurso anunciado que não existe |
| **Elementos nativos primeiro**; o cartão vira `<button>` | `div role="button"` | Enter e Espaço não abrem o cartão atual (medido) |
| **`Field`** como única peça de rótulo, erro e `aria-*` | `htmlFor`/`aria-*` à mão em cada campo | 5 campos e 1 seletor sem nome no código inicial |
| **`noValidate`** e mensagens do projeto | balão nativo do navegador | o balão nativo aparece no idioma do navegador |
| **Alternativa de ponteiro único** ao arrastar, e **sensor de teclado** | só arrastar com ponteiro | WCAG 2.5.7; as instruções atuais anunciam um recurso que não existe |
| **Manter `@dnd-kit/core` sozinho**, atrás de uma peça nossa | acrescentar o `@dnd-kit/sortable`, ou trocar para `@dnd-kit/react`, `@hello-pangea/dnd` ou `pragmatic-drag-and-drop` | continuidade; o lugar da cena já é calculado pelo domínio, e o risco de a biblioteca estar parada é contido pela troca localizada |
| **Tokens semânticos, nenhuma cor fixa**; token próprio para borda de campo | cor fixa por componente | 11 cores fixas no `Card` ignoram o tema; a borda atual tem 1,37:1 |
| **Um tema só se todos os pares passam**; recomendação: dois temas por `prefers-color-scheme` | manter o tema claro que nunca é usado e falha em três pares | contraste testado nos tokens |
| **Textos em tabela por tela**, em português, `lang="pt-BR"` | texto digitado no JSX | um lugar para o idioma; o teste importa o texto |
| **Um diálogo por tela**, derivado da seleção | um diálogo por cena | 100 cenas, 100 diálogos |
| **`axe-core` chamado por auxiliar próprio** e **`eslint-plugin-jsx-a11y`** | `vitest-axe` | o invólucro está parado desde jan/2025; o auxiliar são poucas linhas |
| **Roteiro manual obrigatório** no PR de interface | só automação | a automação vê uma parte dos problemas, e não vê leitor de tela, zoom nem arrastar real |

---

**[Documentação de Código ←](DOCUMENTACAO.md)**
