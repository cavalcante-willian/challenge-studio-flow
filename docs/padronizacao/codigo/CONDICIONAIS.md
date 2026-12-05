[← Índice](../../PADRONIZACAO_INDEX.md) · [Próximo: DOCUMENTACAO.md](DOCUMENTACAO.md)

# Condicionais e Fluxo de Controle — TypeScript / React

> **Escopo**: a regra de condicionais e fluxo de controle para o código
> **TypeScript e React** deste projeto: a tese, a hierarquia de 12 níveis, o
> tratamento do JSX e as regras de revisão. Os exemplos usam o domínio do
> **Studio Flow**: cenas que avançam por etapas num kanban. Os pontos em que a
> linguagem oferece menos (ou outros) recursos estão em
> [Particularidades de TypeScript e React](#particularidades-de-typescript-e-react).
>
> **Nota sobre exemplos**: os trechos de código são ilustrativos — nomes de
> arquivos e funções podem não coincidir exatamente com o código real, mas a
> estrutura e a intenção são vinculantes. O **código** dos exemplos é em inglês,
> como no projeto; **comentários e documentação** são em português.
>
> **Documentos relacionados**: [`ERROS.md`](../qualidade/ERROS.md),
> [`VALORES.md`](VALORES.md), [`VALIDACAO.md`](../qualidade/VALIDACAO.md),
> [`INTERFACE.md`](INTERFACE.md) e [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md).

## Sobre Este Documento

Este documento **não existe para ensinar a usar `if` corretamente.** Ele
existe para eliminar `if` do código.

**A tese**: máquina não lê código — para ela, tanto faz se há um `if` em cada
linha ou nenhum. Quem lê é humano, e o projeto será lido por humanos *muito* e
ao longo de anos: em revisões de PR, em correção de bug às 2h da manhã, em
onboarding de quem acabou de chegar, em crescimento de funcionalidade. Cada
`if` é uma **bifurcação que o leitor é forçado a manter na cabeça** enquanto lê
o resto — porque o resto só faz sentido depois de saber qual caminho foi
tomado. `if` aninhado é memória de trabalho dobrada. `if` espalhado é memória de
trabalho multiplicada pelo número de arquivos.

A expectativa deste projeto é que **a grande maioria dos `if` que parecem
necessários seja modelagem incompleta**: uma regra que devia ter nome, um tipo
que devia saber fazer, uma tabela que devia existir. O que é vinculante não é
um percentual: é a regra de analisar todo `if` antes de deixá-lo entrar.
Portanto:

- **`if` que constrói condicional é proibido** — a primeira análise de
  qualquer `if` é "isto é uma condicional?"; se sim, ele não entra: a resposta
  é eliminar a bifurcação (níveis 1 → 10), nunca escolher uma técnica melhor de
  condicional;
- **`if` só entra como resíduo** — quando a linguagem exige (uma saída sim/não
  que nenhuma das 10 técnicas anteriores substitui) **e** a
  [pergunta zero](#regra-de-ouro) não justifica um arquivo novo;
- todo `if` novo no diff **precisa identificar qual nível da hierarquia abaixo
  falhou** e por quê;
- **no máximo um condicional por função** — guard (nível 11) ou bloco
  (nível 12), tanto faz: o segundo é pedido de refatoração, não questão de
  estilo, e o lint o recusa
  (ver [Regra Mensurável de Revisão](#regra-mensurável-de-revisão)).

Hierarquias de "como escolher a estrutura condicional certa" costumam tratar o
`if` como técnica de nível médio, e isso dá espaço demais a ele. Aqui a
hierarquia tem outro objetivo: **cada nível acima remove a bifurcação do fluxo
de leitura**; o `if` só sobrevive no fim, quando nada mais removeu.

---

## Particularidades de TypeScript e React

TypeScript tem **uniões discriminadas** e `Record` exaustivo, mas **não tem**
`switch` como expressão, não tem `match` e não tem operadores que tornem a
ausência segura. React acrescenta uma segunda fonte de condicionais: o JSX.

| Tema | Regra neste projeto |
|---|---|
| Hierarquia fechada | união discriminada (`kind`) mais `Record<Kind, …>`: **esquecer uma variante é erro de compilação** |
| Exaustividade garantida | tabela tipada por `kind` (nível 3). `switch` com `default: never` **não** é usado: o `default` já é um ramo |
| `switch` | **proibido**. Vira tabela (níveis 1, 2 ou 3) |
| Ausência | `null`/`undefined` proibidos em `domain` e `application`; `?.`, `??` e `!` também (ver [Proibições](#proibições-absolutas)) |
| JSX | `&&`, ternário e `if … return null` **são condicionais** e entram na contagem (ver [Condicionais no JSX](#condicionais-no-jsx)) |
| Coleções | `filter`/`map`/`some`/`every`/`reduce`; `for…of` só para efeito colateral por item |
| Compilador | `strict`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` **ligados**: `array[i]` e propriedade opcional passam a ser `T \| undefined`, e a ausência deixa de passar despercebida |

### O que conta como condicional

Tudo o que escolhe um caminho em tempo de execução conta, **mesmo quando não se
chama `if`**:

| Construção | Conta como condicional |
|---|---|
| `if` / `else` / `switch` / `case` | sim |
| ternário `a ? b : c` | sim |
| `&&`, `\|\|`, `??` e as atribuições `&&=`, `\|\|=`, `??=` | sim |
| encadeamento opcional `a?.b`, `a?.()` | sim |
| valor padrão de parâmetro `(x = 3)` | sim |
| `for`, `for…of`, `while` | sim (um laço é a condicional da repetição) |
| `.map(...)` sobre uma lista de zero ou um item | **não**: é a forma de eliminar a condicional |

A lista é a mesma que a regra `complexity` do ESLint conta, e é por isso que o
teto pode ser imposto por ferramenta, e não só por revisão.

> **Se o projeto ganhar um recurso de linguagem novo** (por exemplo, o
> `match` de padrões, se vier ao TypeScript), o nível 3 deve ser reavaliado — a
> decisão fica registrada aqui, não por deriva silenciosa.

---

## Regra de Ouro

`if`/`switch`/ternário solto é sintoma de modelagem incompleta.

**A primeira questão — sempre, antes de qualquer técnica:**

> **"Este `if` está construindo uma CONDICIONAL — fazendo a função escolher
> entre caminhos?"**

Se a resposta for sim, **ele está errado**. Não é questão de estilo, nem de
indentação, nem de "usar com cuidado": condicionar em tempo de execução é
modelagem incompleta. Um `if` condicional empacota no mesmo arquivo várias
razões de mudança (a razão do caminho A, a razão do caminho B, a razão do
fallback…); quando ele é refatorado, cada razão vira seu próprio arquivo — se o
`if` estava ali, o arquivo já tinha mais de uma razão para mudar e estava
incorreto.

A resposta nunca é "escolher uma técnica melhor de condicional": é **eliminar a
bifurcação**. A hierarquia abaixo não ensina a construir condicionais — são as
formas de remover a bifurcação da leitura (níveis 1 → 10). O que sobra depois
de eliminar é resíduo, não técnica (níveis 11 e 12).

Depois da primeira questão, faça a **pergunta zero**:

> **"Esta variação de comportamento merece um tipo próprio?"**

Na maioria dos casos em que um `if` parece necessário para escolher "qual
etapa vem depois" ou "qual rótulo mostrar para esta etapa", o que está
acontecendo é que existe um dado ou um tipo ainda não criado. Extrair essa
responsabilidade para seu próprio arquivo elimina o `if` — a decisão passa a
estar codificada no sistema de tipos, não no fluxo de execução.

```ts
// ANTES — if mascarando variação de comportamento por etapa
export const nextStep = (step: number): number => {
  if (step === 1) return 2;
  if (step === 2) return 3;
  if (step === 3) return 4;
  if (step === 4) return 5;
  return 5; // a última etapa "avança" para ela mesma? ninguém sabe
};

// DEPOIS — a variação virou dado: o que vem depois de cada etapa é uma lista,
// e a última etapa tem lista vazia (a ausência de próxima etapa é um valor, não um caso)
// domain/step/nextStepsOf.ts
export const nextStepsOf: Record<StepId, readonly StepId[]> = {
  1: [2],
  2: [3],
  3: [4],
  4: [5],
  5: [],
};

// domain/step/canMove.ts — sem if: a regra "só avança uma etapa" é uma consulta
export const canMove = (from: StepId, to: StepId): boolean => nextStepsOf[from].includes(to);
```

Quando a variação é de **colaborador** (e não de dado), a escolha de *qual*
adaptador construir acontece **uma única vez**, na raiz de composição
(`composition/`, ver [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)), nunca
repetida em cada caso de uso:

```ts
// composition/buildLogSinks.ts — a composição decide uma única vez, por tabela
const sinksByEnvironment: Record<EnvironmentName, readonly LogSink[]> = {
  development: [consoleSink, memoryBufferSink],
  production: [memoryBufferSink],
  test: [],
};
export const buildLogSinks = (environment: EnvironmentName): readonly LogSink[] =>
  sinksByEnvironment[environment]; // novo ambiente no tipo quebra o build aqui, não em produção
```

Se depois da pergunta zero a resposta for "não, não justifica um tipo",
consulte a hierarquia abaixo — na ordem em que está. Ela não é uma lista de
alternativas equivalentes: **é a sequência de perguntas na ordem em que mais
eliminam bifurcações da leitura.** Os níveis 1 → 10 **eliminam** a condicional;
os níveis 11 e 12 são o **resíduo**.

---

## Hierarquia de Preferência — 12 Níveis

| # | Técnica | O que elimina da leitura |
|---|---|---|
| 1 | **Mapeamento estático** (`Record` sobre união literal → dado fixo) | Elimina a lógica: sobra dado puro |
| 2 | **Comportamento mora no tipo** (variantes que implementam a mesma interface; Strategy/State) | Elimina a decisão: cada tipo já sabe o que fazer |
| 3 | **Tabela por `kind`** (união discriminada + `Record<Kind, handler>`) | Decisão mora fora do tipo; esquecer uma variante é erro de compilação, não aviso |
| 4 | **`Result<T, E>` + propagação sem `try`/`catch`** | O erro vira dado que atravessa o fluxo |
| 5 | **Specification/Policy** (regra de negócio com nome e tipo) | Elimina condição inline muda: a regra vira vocabulário do domínio |
| 6 | **Pipeline / cadeia de passos** | Elimina sequência de `if (tem X)`: viram etapas encadeadas |
| 7 | **`Map`/registro de runtime** | Elimina `else if` de chave dinâmica: viram consulta |
| 8 | **Null Object** | Elimina checagem de ausência: a ausência já tem comportamento |
| 9 | **Comportamento injetado** (função recebida por parâmetro) | Elimina "perguntar e decidir": o comportamento chega pronto |
| 10 | **Validação declarativa** (tipos estritos, tabela de regras, atributos do HTML) | Elimina guard manual: a pré-condição vira infraestrutura |
| 11 | **Guard clause (early return)** | Resíduo: pré-condição sim/não que a linguagem só expressa com `if` — único ponto, linha reta depois dele |
| 12 | **`if` com bloco** | ⚠ Resíduo, raro. Exige justificativa no diff |

> **Resíduo (níveis 11 e 12)**: os níveis 1 → 10 eliminam a condicional. Os
> níveis 11 e 12 só entram quando a linguagem exige um `if` (uma saída sim/não
> que nenhuma das 10 técnicas substitui, ou efeitos compostos sem outra
> estrutura) **e** a pergunta zero não justifica um arquivo novo.

---

## 1. Mapeamento Estático

### Quando usar

- União literal → valor fixo que nunca muda em runtime.
- A tabela pode ser lida como dado, não como lógica.
- Adicionar um caso novo significa acrescentar uma entrada, não editar código
  de fluxo.

**Prefira `Record<Union, Dado>`**: o compilador exige uma entrada por membro da
união — esquecer um caso é erro de compilação. Um `Record<string, …>` ou um
objeto solto não tem essa garantia (esquecer uma chave só falha em runtime) e
fica reservado a chaves que **não** são uma união fechada (ver nível 7).

```ts
// CORRETO — dado puro; esquecer um rótulo não compila
// (exemplo da regra: hoje os nomes das etapas vêm da produção, em `Production.steps`)
export const stepLabels: Record<StepId, string> = {
  1: 'Roteirizado',
  2: 'Em pré-produção',
  3: 'Em gravação',
  4: 'Em pós-produção',
  5: 'Finalizado',
};

// ERRADO — lógica onde só cabe dado; cada `if` é uma pergunta extra para o leitor
export const stepLabel = (step: number): string => {
  if (step === 1) return 'Roteirizado';
  if (step === 2) return 'Em pré-produção';
  if (step === 3) return 'Em gravação';
  if (step === 4) return 'Em pós-produção';
  return 'Finalizado';
};
```

---

## 2. Comportamento Mora no Tipo

### Quando usar

- Cada variante de um estado/tipo **sabe fazer** as coisas — não recebe ordem
  de um `switch` que sabe o que ela faz.
- A lista de variantes tende a crescer; com variantes polimórficas, crescer é
  adicionar arquivo — sem condicional existente para lembrar de atualizar.
- É a aplicação direta da pergunta zero: o `if` é substituído por um sistema de
  tipos que torna a decisão desnecessária.

No TypeScript, o tipo "sabe fazer" porque **cada variante é um objeto que
implementa a mesma interface**, cada uma em seu arquivo.

```ts
// CORRETO — cada alvo de soltura sabe calcular onde a cena vai parar; quem chama não decide nada
// domain/placement/DropTarget.ts
export interface DropTarget {
  placementFor(movingScene: Scene): Placement;
}

// domain/placement/columnDropTarget.ts — soltou sobre a coluna: vai para o fim dela
export const columnDropTarget = (column: Column): DropTarget => ({
  placementFor: (movingScene) => endOfColumn(column, movingScene),
});

// domain/placement/sceneDropTarget.ts — soltou sobre outra cena: ocupa a posição dela
export const sceneDropTarget = (sceneUnderPointer: Scene): DropTarget => ({
  placementFor: (movingScene) => positionOf(sceneUnderPointer, movingScene),
});

// uso — linha reta, sem if, sem switch: o leitor não precisa escolher caminho
const placement = dropTarget.placementFor(scene);

// ERRADO — o chamador precisa conhecer todos os alvos para poder chamá-los
export const placementForWrong = (target: Column | Scene, scene: Scene): Placement => {
  if ('scenes' in target) return endOfColumn(target, scene);
  return positionOf(target, scene); // um terceiro alvo exige lembrar de editar este if
};
```

**Por quê**: sob o `if`, o leitor precisa reconstruir mentalmente a matriz de
variantes × ações; sob polimorfismo, a resposta está no arquivo do tipo — cada
pergunta respondida no lugar em que ela nasce.

---

## 3. Tabela por `kind` (despacho exaustivo sobre união discriminada)

### Quando usar

- A variação **é real** (não é estado com comportamento, é forma com dados) e a
  decisão **pertence a quem consome** — apresentação, mapeamento, serialização
  — não ao domínio. Colocar isso dentro do tipo (nível 2) misturaria
  responsabilidade de apresentação com responsabilidade de domínio.
- A exaustividade precisa ser garantida pelo compilador **de verdade**, não por
  convenção: esquecer uma variante é **erro de compilação** (`Property 'x' is
  missing in type …`) em todo lugar que consome a união — não um aviso que se
  cala com `default`.
- Regra: **uma decisão por tabela**, e a tabela não tem outra responsabilidade.

O mecanismo é uma única função de despacho, `matchKind`, em arquivo próprio,
que recebe a união e **uma tabela com uma entrada por variante**:

```ts
// domain/match/Handlers.ts — uma entrada obrigatória por `kind` da união
export type Handlers<U extends { readonly kind: string }, R> = {
  [K in U['kind']]: (variant: Extract<U, { kind: K }>) => R;
};

// domain/match/matchKind.ts — o único ponto de despacho; é a ÚNICA função com asserção de tipo,
// porque o TypeScript não correlaciona `value.kind` com a entrada da tabela. Está coberta por teste.
export const matchKind = <U extends { readonly kind: string }, R>(
  value: U,
  handlers: Handlers<U, R>,
): R => (handlers[value.kind as U['kind']] as (variant: U) => R)(value);
```

```ts
// domain/remote/RemoteData.ts — o estado de um carregamento é uma união fechada
export type RemoteData<T> =
  | { readonly kind: 'idle' }
  | { readonly kind: 'loading' }
  | { readonly kind: 'failure'; readonly message: string }
  | { readonly kind: 'success'; readonly value: T };

// presentation/board/ScenesBoardContent.tsx — a decisão mora aqui, fora do domínio,
// mas obrigada a tratar toda variante. Remover `loading` da tabela é erro de compilação.
const contentByState = {
  idle: () => <BoardPlaceholder />,
  loading: () => <BoardSkeleton />,
  failure: (state) => <BoardFailure message={state.message} />,
  success: (state) => <Board scenes={state.value} />,
} satisfies Handlers<RemoteData<readonly Scene[]>, ReactElement>;

export const ScenesBoardContent = ({ state }: { state: RemoteData<readonly Scene[]> }) =>
  matchKind(state, contentByState);

// ERRADO — cadeia de comparações sobre a mesma união: parece exaustiva, mas não é.
// Compila sem aviso mesmo faltando `failure`, e continua compilando quando
// uma variante nova (ex.: `stale`) for adicionada
export const ScenesBoardContentWrong = ({ state }: { state: RemoteData<readonly Scene[]> }) => {
  if (state.kind === 'loading') return <BoardSkeleton />;
  if (state.kind === 'success') return <Board scenes={state.value} />;
  return <BoardPlaceholder />; // `failure` cai aqui, em silêncio
};
```

> O ganho da tabela não é estilo de escrita, é mecânico: `contentByState` não
> compila enquanto faltar uma entrada. Quem precisar de mais de uma decisão
> sobre a mesma união (uma para exibir, outra para registrar no log) escreve
> outra tabela — cada uma protegida igualmente pelo compilador, sem depender de
> disciplina do autor.

---

## 4. `Result<T, E>` + Propagação sem `try`/`catch`

### Quando usar

- Propagação de erro tipado entre funções de domínio e de aplicação.
- Conversão entre tipos de erro no ponto de cruzamento de camada (ex.: falha de
  rede, que é da infraestrutura, convertida para erro de domínio).
- Substitui `try`/`catch` como controle de fluxo corrente: sobram `catch`s
  apenas onde a API externa realmente lança.

Convenção do projeto (ver [`ERROS.md`](../qualidade/ERROS.md)): toda função
falível de domínio e de aplicação retorna `Result<T, E>` explícito; exceção é
para falha genuinamente excepcional na fronteira com a infraestrutura, nunca
rotina de domínio.

O `Result` é **uma interface com uma única operação-base**, `resolve`, e duas
variantes criadas por funções. **Cada operação derivada é uma função em arquivo
próprio**, escrita em cima de `resolve`. A biblioteca em si não contém `if` —
cada variante sabe o que fazer, **por polimorfismo**:

```ts
// domain/result/Result.ts — o contrato: uma única operação-base
export interface Result<T, E> {
  resolve<R>(onSuccess: (value: T) => R, onFailure: (error: E) => R): R;
}

// domain/result/success.ts — a variante de sucesso: só `resolve`
export const success = <T, E = never>(value: T): Result<T, E> => ({
  resolve: (onSuccess) => onSuccess(value),
});

// domain/result/failure.ts — a variante de falha: só `resolve`
export const failure = <E, T = never>(error: E): Result<T, E> => ({
  resolve: (_onSuccess, onFailure) => onFailure(error),
});

// domain/result/mapResult.ts — transformar o valor, sem poder falhar
export const mapResult = <T, U, E>(result: Result<T, E>, transform: (value: T) => U): Result<U, E> =>
  result.resolve(
    (value) => success<U, E>(transform(value)),
    (error) => failure<E, U>(error),
  );

// domain/result/chainResult.ts — encadear uma operação que também pode falhar
export const chainResult = <T, U, E>(
  result: Result<T, E>,
  next: (value: T) => Result<U, E>,
): Result<U, E> => result.resolve(next, (error) => failure<E, U>(error));
```

> **Por que não há `result.map(...)` fluente.** Um método `map` dentro do
> objeto obrigaria cada variante a implementá-lo (duas implementações da mesma
> operação), ou a reunir todas as operações num só arquivo — uma segunda e uma
> terceira razão de mudar. A função solta em arquivo próprio faz o mesmo sem
> nada a mais, e `result.resolve` continua a única operação que as variantes
> conhecem.

```ts
// CORRETO — propagação explícita, linha reta: cada etapa só roda se a anterior teve sucesso
// application/scene/moveScene/moveScene.ts
export const moveScene = (
  scenes: SceneGateway,
  command: MoveSceneCommand,
): Promise<Result<Scene, MoveSceneError>> =>
  /* ... a cadeia de passos; ver níveis 5 e 6 ... */;

// ERRADO — exceção genérica como controle de fluxo corrente: o leitor precisa
// rastrear try/catch espalhados para entender o fluxo
export const moveSceneWrong = async (id: string, to: number): Promise<Scene> => {
  try {
    const scene = await fetchSceneOrThrow(id);
    const moved = moveOrThrow(scene, to);
    return await saveOrThrow(moved);
  } catch (e) {
    throw new Error('erro'); // não diz qual etapa falhou, nem por quê
  }
};
```

**Regra**: um `catch` só é justificado na fronteira com uma API que
genuinamente lança (`fetch`, `JSON.parse`, `localStorage`) e só quando
**converte** para `Result<T, E>` — nunca re-lançamento vazio que só adiciona
camada sem informação nova (ver [`ERROS.md`](../qualidade/ERROS.md)).

---

## 5. Specification / Policy

### Quando usar

- Regra de negócio que aparece **inline** em mais de um lugar, ou numa condição
  longa com `&&`/`||` misturado.
- A condição tem nome no domínio ("é a etapa imediatamente seguinte", "a data
  não está no passado") — se você consegue nomeá-la, ela merece um tipo.

Uma regra é uma função pura `(input) => boolean`, em arquivo próprio, e as
regras se combinam **por coleção**, sem `&&`:

```ts
// domain/rule/Rule.ts
export type Rule<A> = (input: A) => boolean;

// domain/rule/allOf.ts — a conjunção é uma consulta sobre a lista, não uma cadeia de &&
export const allOf =
  <A>(rules: readonly Rule<A>[]): Rule<A> =>
  (input) =>
    rules.every((rule) => rule(input));

// domain/rule/anyOf.ts — a disjunção, igualmente por coleção, sem `||`
export const anyOf =
  <A>(rules: readonly Rule<A>[]): Rule<A> =>
  (input) =>
    rules.some((rule) => rule(input));

// CORRETO — a regra vira vocabulário: o leitor lê o nome, não reconstrói a fórmula
// domain/scene/rule/isImmediateNextStep.ts
export const isImmediateNextStep: Rule<MoveRequest> = ({ from, to }) => canMove(from, to);

// domain/scene/title/rule/isSceneTitle.ts — a composição de regras tem nome
export const isSceneTitle = allOf<string>([
  isNonBlankText,
  isAtMostLength(SCENE_TITLE_MAX_LENGTH),
  hasNoControlCharacters,
]);

// domain/scene/rule/canMoveScene.ts — a composição também tem nome
export const canMoveScene = allOf<MoveRequest>([isImmediateNextStep, isNotFinished]);

// ERRADO — condição muda inline; quem lê precisa decodificar a fórmula toda vez,
// e a mesma fórmula reaparece copiada no modal e no arrastar
if (from + 1 === to && from !== 5 && scene.title.trim() !== '' && !scene.locked) {
  /* ... */
}
```

Uma regra isolada ainda precisa virar falha. Isso é feito **uma única vez**, por
um passo reutilizável de pipeline (nível 6) que concentra o único guard da
verificação:

```ts
// domain/rule/requireThat.ts — o ponto único de guard para "regra atendida ou erro tipado"
export const requireThat =
  <A, E>(rule: Rule<A>, errorFor: (input: A) => E) =>
  (input: A): Result<A, E> => {
    if (!rule(input)) return failure<E, A>(errorFor(input)); // nível 11: resíduo único, reutilizado
    return success<A, E>(input);
  };
```

**Por quê**: a condição inline obriga o leitor a *reescrever* a regra na cabeça
a cada leitura; a specification obriga apenas a *ler* o nome. E quando a regra
muda, ela muda em um arquivo — não em todos os `if` que a duplicaram.

---

## 6. Pipeline / Cadeia de Passos

### Quando usar

- Sequência do tipo "se tem X, faça Y; depois se tem Z, faça W" — típica de
  fluxo de atualização, de movimentação e de criação de cena.
- Cada passo é uma ação com pré-condição própria; a ordem importa.

```ts
// domain/pipeline/Step.ts
export type PipelineStep<C, E> = (context: C) => Result<C, E>;

// domain/pipeline/runPipeline.ts — o único ponto de propagação; a falha curto-circuita sem if
export const runPipeline = <C, E>(
  steps: readonly PipelineStep<C, E>[],
  initial: C,
): Result<C, E> =>
  steps.reduce<Result<C, E>>((current, step) => chainResult(current, step), success<C, E>(initial));

// CORRETO — a ordem é declarada uma única vez, legível como lista
// application/scene/moveScene/moveSceneSteps.ts
export const moveSceneSteps: readonly PipelineStep<MoveContext, MoveSceneError>[] = [
  requireThat(isImmediateNextStep, notImmediateNextStepError),
  requireThat(isSceneNotFinished, sceneAlreadyFinishedError),
];

// ERRADO — cada etapa escondida num if; o leitor precisa executar a função
// mentalmente para descobrir a ordem e o que acontece quando algo falha
if (validateStep) { /* ... */ }
if (scene.episode > 0) { /* ... */ }
if (config.persist) { /* ... */ }
```

---

## 7. `Map` / Registro de Runtime

### Quando usar

- Chave dinâmica (não fixa em tempo de compilação) seleciona ação ou dado.
- Diferente do nível 1: a chave não é uma união fechada consultada por valor
  fixo, é um identificador recebido de fora (um código de status HTTP, um slug,
  um id).

```ts
// CORRETO — consulta por chave dinâmica; adicionar um status = nova entrada, não novo if.
// O `undefined` de Map.get é convertido em erro tipado AQUI, na fronteira do registro —
// nenhum undefined atravessa para o chamador
// infrastructure/http/failureByStatus.ts
export const failureByStatus: ReadonlyMap<number, ApiFailureKind> = new Map([
  [400, 'validation'],
  [404, 'not-found'],
  [409, 'conflict'],
  [422, 'rule-violation'],
]);

// infrastructure/http/failureKindOf.ts
export const failureKindOf = (status: number): Result<ApiFailureKind, UnmappedStatus> =>
  fromAbsence(failureByStatus.get(status), () => unmappedStatus(status));

// domain/result/fromAbsence.ts — a ausência vira erro tipado na fronteira. É o PONTO ÚNICO do projeto
// em que `undefined` é inspecionado; o resto do código recebe `Result` e nunca vê a ausência.
export const fromAbsence = <T, E>(value: T | undefined, errorFor: () => E): Result<T, E> => {
  if (value === undefined) return failure<E, T>(errorFor()); // nível 11: resíduo único e testado
  return success<T, E>(value);
};

// ERRADO — else if de chave dinâmica; cada status novo edita esta função
export const failureKindOfWrong = (status: number): string => {
  if (status === 400) return 'validation';
  if (status === 404) return 'not-found';
  if (status === 409) return 'conflict';
  throw new Error(String(status));
};
```

---

## 8. Null Object

### Quando usar

- A ausência de valor precisa de **comportamento padrão**, não de checagem
  repetida em cada uso.
- Se `if (x === undefined)` aparece em mais de um lugar para a mesma ausência,
  é Null Object faltando.

```ts
// CORRETO — a ausência já sabe se comportar; zero checagem espalhada
// domain/scene/stamp/Stamp.ts
export interface Stamp {
  asText(): string;
}

// domain/scene/stamp/recordedStamp.ts
export const recordedStamp = (instant: Instant): Stamp => ({
  asText: () => instant,
});

// domain/scene/stamp/unrecordedStamp.ts — a cena nunca carimbada não tem data inventada
export const unrecordedStamp: Stamp = {
  asText: () => '',
};

// uso — linha reta, sem if
const shown = scene.updatedAt.asText();

// ERRADO — cada chamador repete a mesma bifurcação
const shownWrong = scene.updatedAt !== undefined ? scene.updatedAt : '';
```

O mesmo vale para a interface: um **componente nulo** (`NoErrorMessage`,
`EmptyColumn`) é o Null Object da tela — ver
[Condicionais no JSX](#condicionais-no-jsx).

---

## 9. Comportamento Injetado (função recebida por parâmetro)

### Quando usar

- O código pergunta "qual forma de X devo usar?" e a resposta vem de fora
  (configuração, caso de uso, preferência do usuário).
- Em vez de decidir no lugar, **receba o comportamento pronto por parâmetro** —
  "tell, don't ask".

```ts
// CORRETO — quem chama decide uma vez, fora da função; a função não pergunta nada
// domain/scene/sortScenes.ts
export const sortScenes = (
  scenes: readonly Scene[],
  compare: (a: Scene, b: Scene) => number,
): readonly Scene[] => [...scenes].sort(compare);

// domain/scene/compareByEpisode.ts, compareByTitle.ts — um critério por arquivo
// composition/… — a escolha vive em um lugar só, por tabela (nível 1), sem default silencioso
export const comparatorByOrder: Record<SceneOrder, SceneComparator> = {
  title: compareByTitle,
  episode: compareByEpisode,
};

// ERRADO — a função pergunta, e cada pergunta nova edita a função
export const sortScenesWrong = (scenes: Scene[], order: string): Scene[] => {
  if (order === 'title') return [...scenes].sort((a, b) => a.title.localeCompare(b.title));
  if (order === 'episode') return [...scenes].sort((a, b) => a.episode - b.episode);
  return scenes;
};
```

---

## 10. Validação Declarativa

### Quando usar

- Pré-condição **técnica** de entrada: obrigatório, faixa, formato.
- A maioria dos guards manuais é infraestrutura repetida. Em TypeScript e HTML
  há três mecanismos, e eles se somam:
  1. **O sistema de tipos** (`strict`): o que o tipo não admite não compila —
     ausência fora do tipo, valor fora da união literal.
  2. **Uma função de leitura por campo** (`parse*`), que é a dona da regra (ver
     [`VALIDACAO.md`](../qualidade/VALIDACAO.md)), juntadas por um único ponto
     de leitura do formulário.
  3. **Os atributos nativos do HTML** (`required`, `min`, `maxLength`, `type`),
     que o navegador já aplica.

```ts
// CORRETO — pré-condição declarada na função de leitura do campo, não ramificada
// domain/scene/title/parseSceneTitle.ts
export const parseSceneTitle = (text: string): Result<SceneTitle, InvalidSceneTitle> =>
  mapResult(requireThat(isSceneTitle, invalidSceneTitleError)(text.trim()), (valid) =>
    makeBrand<string, 'SceneTitle'>(valid),
  );

// presentation/scene/form/TitleField.tsx — o navegador também recebe a regra
// <input type="text" required maxLength={SCENE_TITLE_MAX_LENGTH} />

// ERRADO — guard manual repetido em todo lugar que recebe a mesma entrada
export const saveWrong = (scene: SceneForm) => {
  if (!scene.title) throw new Error('title');
  if (scene.title.length > 120) throw new Error('title');
  if (!scene.episode) throw new Error('episode');
};
```

> A adoção de uma biblioteca de esquemas para (2) é uma **decisão de
> dependência** e, se acontecer, entra em [`DECISOES.md`](../fundamentos/DECISOES.md)
> com a alternativa descartada.

---

## 11. Guard Clause (Early Return) — resíduo de pré-condição sim/não

### Quando usar

- Pré-condição de **domínio** que não tem expressão em tipo nem em tabela, e a
  falha encerra a função — e a linguagem não tem outra forma de expressar essa
  saída: é o caso em que o `if` é inevitável. A primeira questão responde
  "não": a função não escolhe caminho — ela encerra na pré-condição e segue em
  linha reta.
- **Um ponto, depois linha reta.** **Teto único: um condicional por função** —
  o guard é *o* condicional da função; não existe "vaga" para um segundo `if`
  nem para um bloco de nível 12 ao lado. Se a pré-condição exige dois `if`s,
  volte ao nível 2 (comportamento mora no tipo) ou 4 (erro tipado) — dois
  guards seguidos já são modelagem incompleta. E nunca `else` após guard.

```ts
// CORRETO — o ÚNICO condicional da função é um guard no topo; depois, linha reta
// domain/scene/placeScene.ts
export const placeScene = (scene: Scene, placement: Placement): Result<Scene, InvalidTransition> => {
  const move = { from: scene.step, to: placement.step };
  if (!isAllowedMove(move)) return failure(invalidTransitionError(move.from, move.to));

  // fluxo principal: sem aninhamento, sem distração
  return success({ ...scene, ...placement });
};

// ERRADO — lógica principal aninhada dentro de ifs; o leitor precisa segurar
// 4 caminhos na cabeça antes de entender a linha que realmente importa
export const placeSceneWrong = (scene: Scene | undefined, to: number | undefined): Scene | Error => {
  if (scene) {
    if (to !== undefined) {
      if (to === scene.step + 1) {
        return { ...scene, step: to as StepId };
      } else {
        return new Error('invalid');
      }
    } else {
      return new Error('missing');
    }
  } else {
    return new Error('missing');
  }
};
```

---

## 12. `if` com Bloco — ⚠ Resíduo, raro

Se você chegou até aqui, **pare e reavalie**. Antes de escrever um `if` solto,
responda:

- União literal → dado fixo sem lógica? → nível 1
- O tipo pode saber fazer isso (State/Strategy)? → nível 2
- É decisão de quem consome (não do tipo), com exaustividade garantida de verdade? → nível 3
- É propagação de erro tipado? → nível 4
- A condição tem nome de regra de domínio? → nível 5
- É sequência de etapas "se tem X, faça Y"? → nível 6
- É chave dinâmica selecionando dado/ação? → nível 7
- É ausência com comportamento padrão? → nível 8
- Dá para injetar o comportamento pronto? → nível 9
- É pré-condição técnica de entrada? → nível 10
- É pré-condição de domínio com falha rápida? → nível 11 (resíduo)

Se **nenhuma** das alternativas acima se aplica — nem a eliminação (níveis
1 → 10) resolve, nem um guard é suficiente (nível 11) — **e** a linguagem exige
o `if` (um bloco de efeitos compostos sem outra estrutura possível), **e** a
pergunta zero respondeu "não, não justifica um arquivo novo", o `if` é admitido
como resíduo. Anote no PR qual nível falhou e por que a linguagem exigiu o `if`.

```ts
// Nível 12 — a condição NÃO é regra de negócio: é checagem de ambiente, local a esta função,
// sem nome de domínio (nível 5 não se aplica); pergunta zero: não justifica arquivo novo só
// para isto; bloco de efeitos compostos que a linguagem exige; único condicional da função
export const announceStartup = (environment: Environment, logger: Logger): void => {
  if (environment.isDevelopment) {
    logger.debug('app.started', field('mode', environment.name));
    logger.debug('app.config.loaded', field('apiUrl', environment.apiUrl));
  }
};
```

Se **qualquer** `if` — guard ou bloco — aparecer **mais de uma vez** na mesma
função, ou na **maioria** das funções de um arquivo, é sinal de refatoração —
**não de estilo, mas de modelagem.**

---

## Condicionais no JSX

O JSX é a fonte mais comum de condicionais escondidas em React. As quatro
formas abaixo contam, cada uma, como **um** condicional da função do
componente, e as quatro têm substituto:

| Forma no JSX | Substituto |
|---|---|
| `{cond && <X />}` | lista de zero ou um item, com `.map` (ou componente nulo) |
| `{cond ? <A /> : <B />}` | tabela de componentes por chave (nível 1 ou 3) |
| `if (!data) return null;` | componente nulo (nível 8) ou tabela por `kind` (nível 3) |
| `{items.length > 0 && …}` | `.map` sobre a lista: lista vazia renderiza nada |

```tsx
// ERRADO — três condicionais numa função só
export const SceneCardWrong = ({ scene, error, isSaving }: Props) => (
  <div>
    {error && <p role="alert">{error}</p>}
    {isSaving ? <Spinner /> : <SaveButton />}
    {scene.updatedAt && <StampBadge stamp={scene.updatedAt} />}
  </div>
);

// CORRETO — nenhum condicional: a lista de mensagens é vazia ou tem um item (renderiza 0 ou 1 alerta),
// o botão vem de uma tabela por estado, e o carimbo tem Null Object (nível 8)
// presentation/scene/SceneCard.tsx
export const SceneCard = ({ scene, messages, savingState }: Props) => {
  const Action = actionBySavingState[savingState]; // Record<SavingState, ComponentType>
  return (
    <div>
      <ErrorMessages messages={messages} />
      <Action />
      <StampBadge stamp={scene.updatedAt} />
    </div>
  );
};

// presentation/common/ErrorMessages.tsx — vazia por construção: nenhuma bifurcação
export const ErrorMessages = ({ ids, messages }: ErrorMessagesProps) => (
  <>
    {messages.map((message, index) => (
      <p key={ids[index]} id={ids[index]} role="alert">
        {message}
      </p>
    ))}
  </>
);
```

**Regras:**

- **Componente não decide o que mostrar: recebe pronto.** A decisão (qual
  estado, qual variante) é calculada fora — no domínio, num hook ou na tabela —
  e o componente só **renderiza** o que recebeu.
- **Componente nulo é componente de verdade**, em arquivo próprio
  (`NoErrorMessage`, `EmptyColumn`), não um `return null` espalhado.
- **Hooks não têm exceção**: um `useEffect` com `if` no corpo conta como o único
  condicional da função, e o efeito deve ser dividido se precisar de dois.
- **Estado de carregamento** (`idle`/`loading`/`failure`/`success`) é sempre a
  união `RemoteData`, nunca três booleanos soltos (`isLoading`, `hasError`,
  `isEmpty`), porque três booleanos têm oito combinações e só quatro significam
  algo.

---

## Árvore de Decisão Rápida

```text
PRIMEIRA QUESTÃO
Este if está construindo uma CONDICIONAL — fazendo a função escolher
entre caminhos?
→ Sim: está errado (modelagem incompleta) — elimine com os níveis 1 → 10

PERGUNTA ZERO
Esta variação (ex.: por etapa, por estado, por alvo de soltura) merece um
tipo próprio?
→ Sim: extraia para novo arquivo/interface/tabela — o if desaparece

CONDICIONAIS (se a pergunta zero respondeu não)

União literal → dado fixo sem lógica?                         → 1  Mapeamento estático (Record)
O tipo pode saber fazer? (State/Strategy)                     → 2  Comportamento no tipo
Decisão de quem consome (não do tipo), exaustividade real?    → 3  Tabela por kind (matchKind)
Propagação de erro entre funções de domínio?                  → 4  Result<T, E> + chainResult/mapResult
A condição tem nome de regra de domínio?                      → 5  Specification/Policy
Sequência de passos "se tem X, faça Y"?                       → 6  Pipeline
Chave dinâmica (status, id, slug)?                            → 7  Map/registro de runtime
Ausência com comportamento padrão?                            → 8  Null Object
Dá para receber o comportamento pronto?                       → 9  Função por parâmetro
Pré-condição técnica de entrada?                              → 10 Validação declarativa
Pré-condição de domínio com falha rápida?                     → 11 Guard clause — resíduo
Efeito composto sem alternativa — e raramente?                → 12 if com bloco ⚠ — resíduo

JSX
cond && <X/>, cond ? <A/> : <B/>, return null                 → lista de zero ou um / tabela / componente nulo

ITERAÇÃO (coleções e processamento em lote)

Filtrar / projetar / verificar sobre coleção?                 → filter / map / some / every / find
Agregar / contar / somar?                                     → reduce
Efeito colateral por item (registrar, notificar)?             → for…of
Efeito que precisa abortar no meio?                           → reduce + chainResult (sem if)
Índice participa do cálculo (reordenação por posição)?        → acesso indexado direto — exceção estrita
```

---

## PARTE 2 — Iteração

A mesma tese vale para laços: **laço é o `if` da repetição** — obriga o leitor
a simular repetições na cabeça. Preferência por operações que descrevem o
*resultado* em vez de simular o *processo*.

### Hierarquia de Preferência

| # | Técnica | Quando usar |
|---|---|---|
| 1 | **`filter` / `map` / `some` / `every` / `find` / `flatMap`** | Projeção, filtragem, verificação sobre coleção |
| 2 | **`reduce`** | Cálculo, redução e propagação de `Result` |
| 3 | **`for…of`** | Efeito colateral necessário por item (registrar, notificar) |
| 4 | **Acesso indexado direto** | O índice participa da estrutura do cálculo (ex.: reordenar por posição) — exceção estrita, não norma |

### I1. Projeção, Filtragem e Verificação

```ts
// CORRETO
// domain/scene/scenesOfStep.ts
export const scenesOfStep = (scenes: readonly Scene[], step: StepId): readonly Scene[] =>
  scenes.filter((scene) => scene.step === step);

// domain/scene/hasScenePending.ts
export const hasScenePending = (scenes: readonly Scene[]): boolean =>
  scenes.some((scene) => scene.step !== FINAL_STEP);
```

Em listas grandes, **agrupar uma vez** é melhor que filtrar uma vez por coluna
(ver [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md)):

```ts
// domain/scene/groupScenesByStep.ts — uma passada, e o resultado é uma tabela por etapa.
// O `for…of` é o único condicional da função (efeito colateral por item, nível 3 da iteração)
export const groupScenesByStep = (scenes: readonly Scene[]): Record<StepId, readonly Scene[]> => {
  const groups: Record<StepId, Scene[]> = { 1: [], 2: [], 3: [], 4: [], 5: [] };
  for (const scene of scenes) groups[scene.step].push(scene);
  return groups;
};
```

### I2. Agregação

```ts
// CORRETO — reduce com valor inicial explícito
// domain/scene/countScenes.ts
export const countScenesOfStep = (scenes: readonly Scene[], step: StepId): number =>
  scenes.reduce((total, scene) => total + Number(scene.step === step), 0);
```

### I3. Efeito Colateral por Item

O `if` não entra nem aqui. Efeito colateral com aborto no meio tem duas partes
— **o laço** e **a propagação** — e elas não precisam morar na mesma função.
Quando o aborto depende de `Result`, a propagação é **o próprio `reduce` +
`chainResult`** (nível 6), e nenhum `if` aparece:

```ts
// CORRETO — a propagação está em chainResult; a função não tem condicional nem laço próprio
// application/scene/applyAll.ts
export const applyAll = <C, E>(
  steps: readonly PipelineStep<C, E>[],
  context: C,
): Result<C, E> => runPipeline(steps, context);

// CORRETO — efeito por item, sem aborto: for…of, sem if
// application/log/logEach.ts
export const logEach = (logger: Logger, events: readonly LogEvent[]): void => {
  for (const event of events) logger.record(event);
};

// ERRADO — .forEach() com função assíncrona: o laço não espera, não propaga e
// qualquer falha vira rejeição não tratada, em silêncio
export const persistWrong = (scenes: Scene[], gateway: SceneGateway): void => {
  scenes.forEach(async (scene) => gateway.save(scene));
};
```

`Array.prototype.forEach` não permite `return` da função, não espera
`Promise`, e esconde a ordem dos efeitos. Sempre que houver efeito colateral,
use `for…of` explícito. **Para trabalho assíncrono sequencial ou paralelo**
(`await` em laço, `Promise.all`), siga
[`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md). `.map` com efeito colateral
dentro é proibido: `.map` projeta, não executa.

### I4. Acesso Indexado — Exceção Estrita

Índice explícito em código de aplicação é sinal de que um método de coleção
resolveria melhor. A exceção é quando o **índice participa da estrutura do
cálculo** — por exemplo, o vão em que uma cena é solta dentro de uma coluna:

```ts
// CORRETO — o encaixe é o dado do problema; não é substituível por filter/map
// domain/scene/position/gapAtSlot.ts
export const gapAtSlot = (positions: readonly number[], slot: number): PositionGap => {
  const lower = Math.max(0, ...positions.slice(0, slot));
  const upper = Math.min(lower + 2 * POSITION_STEP, ...positions.slice(slot));
  return { lower, upper };
};
```

Com `noUncheckedIndexedAccess` ligado, `items[i]` é `T | undefined` e a
ausência volta a ser explícita; o acesso indexado cru, sem passar por
`fromAbsence`, fica restrito a esse tipo de função. O que continua proibido é
índice quando a operação é puramente consulta sobre uma coleção (ver I1).

---

## Regra Mensurável de Revisão

Regra contável, aplicada por quem revisa **e pela ferramenta** — não depende de
gosto:

1. **Teto por função: um único condicional** — qualquer `if`, ternário, `&&`,
   `||`, `??`, `?.`, valor padrão de parâmetro ou laço conta, guard (nível 11)
   ou bloco (nível 12). Dois, no diff, é pedido de refatoração. Não há vaga
   extra: guard não abre espaço para um segundo `if`, nem para um bloco ao lado.
2. **O teto é imposto pelo lint.** A regra `complexity` do ESLint conta
   exatamente as construções da tabela
   [O que conta como condicional](#o-que-conta-como-condicional): uma função
   sem condicional tem complexidade 1, e o **máximo permitido é 2**. Uma função
   com um `if` e um `for` já tem 3 e falha. A configuração exata mora em
   [`BUILD.md`](../qualidade/BUILD.md).
3. **Todo `if` novo identifica o nível da hierarquia** que foi tentado e por que
   falhou — e, quando é resíduo (níveis 11/12), por que a linguagem exige o
   `if` e por que a pergunta zero não justificou um arquivo novo. A
   justificativa vai na descrição do PR. Sem justificativa, o `if` não entra.
4. **Desligar a regra exige justificativa escrita.** Um comentário
   `eslint-disable` sem a explicação do nível que falhou é recusado; e um
   `eslint-disable` que não está mais suprimindo nada também falha o lint.
5. **Padrão de repetição é recusa imediata**: o mesmo `if` em dois arquivos, ou
   `else if` encadeado com 3+ ramos, não vai a `main` — refatora-se primeiro
   (níveis 1, 2, 5 ou 7 conforme o caso).
6. **Contagem por arquivo**: `if` com bloco na maioria das funções de um
   arquivo = o arquivo tem uma responsabilidade que ainda não virou tipo.

---

## Proibições Absolutas

- **`switch`**, em qualquer forma. Vira tabela: nível 1 (dado), 2 (tipo) ou 3
  (despacho por `kind`). Um `switch` é sujeito a *fall-through* e, mesmo com
  `default: never`, mantém a decisão dentro da função.
- **`else if` encadeado com 3+ ramos** para variante que tem comportamento
  próprio → nível 2 (tipo); para chave dinâmica → nível 7 (registro); para
  união literal sem lógica → nível 1 (dado).
- **`else` após guard clause** — o guard já retornou; `else` aqui é o
  aninhamento disfarçado. Reescreva com linha reta (nível 11).
- **`null` e `undefined` como retorno, argumento de domínio ou fallback**, e
  todo operador que os esconde — **ausência é modelada, não operada; tudo deve
  ser explícito.** Em `domain` e `application` isso inclui:
  - função que **retorna `null` ou `undefined`**;
  - **`??` e `||` como valor de reserva** (`x ?? 'padrão'`, `x || 0`): trocam a
    ausência por um valor inventado, sem que o validador, o erro ou o teste
    enxerguem;
  - **encadeamento opcional** `a?.b` e a asserção não nula `a!.b`;
  - **propriedade opcional** (`field?: T`) e **valor padrão de parâmetro**
    (`(x = 3)`);
  - o ternário `x !== undefined ? x : y`.

  A ausência vira **Null Object** (nível 8), **`Result<T, E>`** (nível 4, via
  `fromAbsence` na fronteira), **comportamento/padrão nomeado no tipo**
  (nível 2) ou **validação na borda** (nível 10) — fallback nomeado mora na
  construção do valor, visível e testado, não escondido em cada uso. A conversão
  de `undefined` acontece **uma vez**, na fronteira onde ele nasce (resposta da
  API, `Map.get`, acesso indexado, evento do navegador).
  Em `infrastructure` e `presentation`, `?.`/`??` continuam contando como o
  único condicional da função.
- **Condição inline com `&&`/`||` de 3+ operandos representando regra de
  negócio** → nível 5 (Specification). *(Limiar de convenção do projeto, não
  medição: com 2 operandos a condição ainda se lê de uma vez; a partir de 3, o
  leitor precisa computar precedência de `&&`/`||` de cabeça para saber o que a
  condição realmente afirma — ponto em que o custo de ler supera o custo de
  extrair a regra.)*
- **`&&` como fluxo de controle** (`cond && efeito()`) e **`&&`/ternário no JSX**
  → [Condicionais no JSX](#condicionais-no-jsx).
- **Cadeia de `typeof`/`instanceof`/`in`/`.kind ===` tratada como garantia de
  exaustividade** sobre uma união — não é: o compilador nunca comprova isso com
  um `if`, com ou sem `else`. Quem precisa de exaustividade garantida de
  verdade usa nível 3.
- **`default` ou ramo final "pega-tudo"** em despacho de domínio sem
  justificativa documentada: ele **desliga** a checagem de exaustividade.
- **Ternário aninhado** (2+ níveis) → tabela ou tipo dedicado.
- **Negações duplas** (`!!x`, `x === false`, `!(a === b)`) — inverta para
  afirmação positiva (ver [Negações Duplas](#negações-duplas)).
- **`throw new Error(...)` genérico ou `catch` que só re-lança** sem converter
  para `Result<T, E>` → seção 4 e [`ERROS.md`](../qualidade/ERROS.md). Também
  proibido: `catch` vazio, `catch (e: any)` e `Promise` sem tratamento de
  rejeição.
- **`any`, `as` e `@ts-ignore` para silenciar o compilador** diante de uma
  união ou de uma ausência. A única asserção de tipo autorizada na lógica de
  condicionais é a de `matchKind`, que é testada. (A criação de tipos de marca
  tem a sua própria, `makeBrand`, descrita em [`VALORES.md`](VALORES.md).)
- **`if` para decidir qual adaptador usar fora do ponto único de composição** —
  a escolha acontece uma única vez na raiz de composição (`composition/`);
  duplicá-la é a duplicação que este documento existe para eliminar.
- **`.forEach()` com efeito que aborta, ou assíncrono**, e **`.map()` com efeito
  colateral** → I3.
- **Acesso indexado fora da função estruturalmente indexada** quando um método
  de coleção resolve com mais clareza → I4.

---

## Negações Duplas

Nunca escreva condições que exijam leitura dupla de negação. Inverta a
condição para afirmação positiva — mesma lógica de todo o documento: menos
passos de interpretação para o leitor.

```ts
// CORRETO — cada `if` é o único condicional da sua função (duas funções distintas)
if (title.trim() === '') return failure(titleRequiredError());
if (!isAuthenticated) return failure(notAuthenticated());

// ERRADO — negação dupla
if (!!title.length === false) { /* ... */ }
if (!(isAuthenticated === false)) { /* ... */ }
```

---

## Checklist de Controle de Fluxo

- [ ] A primeira questão foi respondida: o `if` não está construindo uma condicional?
- [ ] A pergunta zero foi feita antes de qualquer `if`/ternário?
- [ ] A hierarquia 1 → 10 foi percorrida nesta ordem, e o nível que falhou está justificado?
- [ ] Se o `if` é resíduo (11/12), o PR justifica por que a linguagem exige e por que não há arquivo novo?
- [ ] A função tem **no máximo um** condicional (guard ou bloco) e o lint passou com `complexity` ≤ 2?
- [ ] Não há `switch` em lugar nenhum?
- [ ] Mapeamentos união → dado vivem num `Record` tipado, sem lógica condicional?
- [ ] Estado/comportamento varia por tipo (State/Strategy) ou por tabela `kind`, não por `if` no chamador?
- [ ] O despacho sobre união usa `matchKind`, de modo que uma variante esquecida não compila?
- [ ] Regra de negócio com nome virou Specification/Policy, não condição inline?
- [ ] Sequência de passos virou pipeline, não `if` encadeado?
- [ ] Chave dinâmica consulta registro, não `else if`?
- [ ] Ausência com comportamento padrão virou Null Object?
- [ ] Ausência é modelada (Null Object, `Result`, padrão no tipo, validação na borda) — nenhum `return undefined`, `??`, `?.`, `!` ou ternário de ausência em `domain`/`application`?
- [ ] Comportamento variável chega pronto por parâmetro (função), não por `string` que a função interpreta?
- [ ] Pré-condição técnica usa mecanismos declarativos (tipos estritos, tabela de regras, atributos HTML)?
- [ ] Propagação de erro usa `Result<T, E>`, não exceção corrente?
- [ ] O JSX não tem `&&`, ternário nem `return null` — usa lista de zero ou um, tabela ou componente nulo?
- [ ] Estado de carregamento é a união `RemoteData`, não booleanos soltos?
- [ ] A escolha de adaptador passa exclusivamente pela raiz de composição?
- [ ] Consulta sobre coleção usa método de coleção, não laço manual com acumulador?
- [ ] `for…of` explícito para efeito colateral (não `.forEach()` nem `.map()`)?
- [ ] Acesso indexado restrito à função estruturalmente indexada?

---

**[Documentação de Código →](DOCUMENTACAO.md)**
