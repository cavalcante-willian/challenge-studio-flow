[← Índice](../../PADRONIZACAO_INDEX.md) · [← BUILD.md](../qualidade/BUILD.md)

# Assincronia — React / TypeScript

> **Escopo**: a assincronia em **React 19 + TypeScript** no navegador: **uma
> thread, sem corridas de dados, mas com intercalação em cada `await`**. A tese é a
> que mais importa num quadro que **grava no servidor enquanto a pessoa
> arrasta**: *nenhuma assincronia implícita, nenhum estado global mutável, e cada
> operação assíncrona descrita num inventário antes de existir*. Ver
> [Premissas de Assincronia](#premissas-de-assincronia).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a regra
> normativa é o texto conceitual. **Todo comportamento do React, do `fetch` e do
> servidor citado foi verificado em execução**, com protótipos das peças aqui
> propostas; os resultados estão nas seções onde importam. O **código inicial**
> não tinha proteção alguma: buscava sem cancelar, gravava sem tratar falha, e
> **movia a cena só na tela, sem nunca confirmá-la**. O **código** é em inglês;
> **comentários e documentação** são em português.
>
> **Documentos relacionados**: [`ERROS.md`](../qualidade/ERROS.md),
> [`API.md`](../qualidade/API.md), [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md) e
> [`OBSERVABILIDADE.md`](OBSERVABILIDADE.md).

Define onde nasce cada operação assíncrona do aplicativo e quem a controla: a
ordem das respostas, a ordem das escritas, a atualização otimista e o seu
desfazer, o que é cancelar (e o que **não** é desfazer), o estado compartilhado
e o inventário.

**Quando consultar:**

- Antes de criar qualquer `useEffect` que busque dados, `setTimeout`,
  `setInterval`, ouvinte de evento ou `Promise.all`
- Ao escrever código que **lê o estado, espera (`await`) e depois escreve**
- Ao introduzir estado que sobrevive a uma tela (variável de módulo, `Map`,
  `useRef` que guarda dado de negócio)
- Ao decidir se uma mudança aparece na tela **antes** ou **depois** de o servidor
  confirmá-la
- Ao testar comportamento sob respostas fora de ordem

---

## Premissas de Assincronia

| Tema | Regra neste projeto |
|---|---|
| Modelo de execução | **uma thread**: não há corrida de dados, mas **cada `await` cede o controle** e o mundo muda entre a ida e a volta |
| Resposta velha | pode chegar **depois** de uma mais nova: **o último pedido vence** ([seção 3](#3-ordem-das-respostas-o-último-pedido-vence)) |
| Escrita | **uma por vez para o mesmo recurso**; recursos diferentes seguem em paralelo ([seção 4](#4-ordem-das-escritas-e-duplo-envio)) |
| Quando a tela muda | movimentos e reordenações: **otimista, com desfazer**; edição e criação: **só após confirmar** ([seção 5](#5-atualização-otimista-e-o-desfazer)) |
| Cancelamento | cancela **a espera do cliente**, **não** a escrita no servidor: o desfecho fica **desconhecido** ([seção 6](#6-cancelar-não-é-desfazer)) |
| Promessa sem dono | proibida: toda promessa é aguardada, devolvida ou convertida em `Result` |
| Concorrência implícita | `setTimeout`/`setInterval`, ouvinte sem remoção, `forEach(async)`, Web Worker, `BroadcastChannel` |
| Estado compartilhado | **nenhum** em escopo de módulo; o estado do quadro tem **um único escritor** (o reducer) |
| Onde mora a correção do dado | **no servidor** (versão, `409`); a fila do cliente é ordem, não garantia ([seção 4](#4-ordem-das-escritas-e-duplo-envio)) |
| Polling, Worker, `BroadcastChannel`, `storage` | **não existem** neste projeto ([seção 9](#9-inventário-de-assincronia)) |

---

## 1. Assincronia É a Regra, Não a Exceção

Este aplicativo é assíncrono por natureza: a pessoa arrasta uma cena enquanto a
anterior ainda está sendo gravada, abre um modal enquanto o quadro recarrega,
clica duas vezes em "Salvar". O código inicial trata isso como se não existisse:

| No código inicial | O que falta |
|---|---|
| `useEffect(() => { fetchScenes(); }, [])` | nenhum cancelamento e nenhuma ordem: uma resposta velha pode sobrescrever a nova |
| `window.addEventListener('storage', …)` no `useEffect` do contexto de produções | **nunca é removido**: cada montagem acrescenta um ouvinte, e nada grava no `localStorage` para o evento existir |
| `handleSave`: `await fetch(…)` sem `try/catch`, e `onUpdate` sempre | uma falha de rede deixa o botão preso em "Salvando…"; um 404 aparece como sucesso |
| `MOVE_SCENE` no `handleDragEnd`, **sem nenhuma chamada à API** | **atualização otimista sem confirmação e sem desfazer**: a cena muda de coluna e **nunca** é gravada |

A regra não é "evitar assincronia", é **nenhuma assincronia implícita ou não
descrita**: toda operação assíncrona está no
[inventário (seção 9)](#9-inventário-de-assincronia) **antes** de existir no
código — não depois, como descoberta de revisão.

**Por quê:** assincronia escondida é a fonte de bugs que só aparecem com rede lenta,
duplo clique ou uma pessoa rápida — e, como ninguém sabe onde ela mora, ninguém a
reproduz fora de lá. Descrever antes custa uma linha na tabela; descobrir depois
custa a confiança de quem usa.

---

## 2. Uma Thread Não Elimina a Corrida

JavaScript no navegador tem **uma thread**: duas funções nunca executam ao mesmo
tempo, e não existe "corrida de dados" no sentido de memória. O que existe é
**intercalação**: em cada `await`, a função **cede o controle** e **volta depois**,
com o mundo diferente. O defeito clássico é o mesmo da leitura-cálculo-gravação:

```ts
// ERRADO — lê o estado, espera, e escreve com base no que leu antes da espera
const onSave = async () => {
  const snapshot = scene;                       // lido agora
  const result = await save(snapshot);          // o mundo muda aqui (outra edição, outra resposta)
  setScene({ ...snapshot, ...result });         // escreve por cima do que mudou enquanto esperava
};

// CORRETO — a decisão acontece depois da espera, sobre o estado de agora
const onSave = async () => {
  const result = await save(scene);
  dispatch(sceneSaved(result));                 // o reducer aplica sobre o estado ATUAL
};
```

**Regras:**

- **Tudo que depende de um valor lido antes de um `await` é suspeito.** Depois da
  espera, quem decide é o **reducer**, que sempre vê o estado de agora.
- **Atualização funcional de estado** (`setX((atual) => …)`) quando o novo valor
  depende do anterior — e, para o estado do quadro, **só o reducer** o altera.
- **Fechamento velho (*stale closure*)**: um `useEffect` ou um `useCallback` com
  dependências incompletas enxerga o estado **da renderização em que nasceu**.
  Quem precisa do valor mais recente **sem** disparar de novo usa um `useRef`
  **só para isso** (nunca para dado de negócio).
- **Nenhum `await` dentro do reducer** nem de função pura: a espera mora no caso
  de uso, e o reducer só recebe o resultado.

**Por quê:** a pessoa que usa vê o resultado da intercalação — uma edição que
"volta" sozinha, uma coluna que mostra o dado de antes. Num modelo de uma thread
isso é invisível no teste feliz, porque o teste não intercala.

---

## 3. Ordem das Respostas: o Último Pedido Vence

Quando dois pedidos de leitura saem um depois do outro, a resposta do **primeiro**
pode chegar **por último**. Sem proteção, a tela mostra o dado **mais velho**.
**Verificado** com duas respostas controladas à mão, a nova resolvida antes da
antiga:

| | O que a tela passa a mostrar |
|---|---|
| Sem proteção | **`antiga`** — a resposta velha sobrescreveu a nova |
| Com `latestOnly` | **`nova`** |

A proteção é uma peça única, `latestOnly`, que **cancela o pedido anterior ao
começar um novo** e, depois da espera, **descarta** o resultado se ele já foi
superado:

```ts
// application/async/Outcome.ts — o desfecho de uma operação que pode ser superada
export type Outcome<T> =
  | { readonly kind: 'completed'; readonly value: T }
  | { readonly kind: 'superseded' };

// application/async/latestOnly.ts — o estado mutável (`current`) mora CONFINADO na fábrica, com dono
// `keyOf` dá a chave do pedido (a coluna): pedidos de chaves diferentes não se superam
export const latestOnly = <Args extends unknown[], T>(
  run: (signal: AbortSignal, ...args: Args) => Promise<T>,
  keyOf: (...args: Args) => string,
): ((...args: Args) => Promise<Outcome<T>>) => {
  const current = new Map<string, AbortController>();
  return async (...args) => {
    const key = keyOf(...args);
    current.get(key)?.abort();                     // o pedido anterior da chave deixa de valer
    const controller = new AbortController();
    current.set(key, controller);
    return outcomeUnlessAborted(controller.signal, await run(controller.signal, ...args));
  };
};

// application/async/outcomeUnlessAborted.ts — o único lugar que decide o desfecho
export const outcomeUnlessAborted = <T>(signal: AbortSignal, value: T): Outcome<T> =>
  signal.aborted ? { kind: 'superseded' } : { kind: 'completed', value };
```

A composição cria **uma** instância e liga o `loadScenes` a ela com a coluna como chave
(`UseCases.loadScenes` devolve um `Outcome`). **O sinal chega até o `fetch`**
(`loadScenes`, `SceneFetcher` e `HttpRequest.signal`, combinado com o prazo por
`AbortSignal.any`), e a requisição velha para de esperar. O que o cancelamento deixa
como registro é só `debug`: `http.request_superseded` e `scenes.load_superseded`, e o
resultado superado, página ou falha, nunca vira `scenes.loaded` nem `scenes.load_failed`.

**Regras:**

- **Cada leitura que pode se repetir passa por `latestOnly`**: a carga do quadro, a
  de cada coluna, o "carregar mais". `superseded` **não é erro**: não aparece na
  tela, não é registrado como falha, e **não atualiza o estado**.
- **O sinal de cancelamento chega até o `fetch`** (`AbortSignal` combinado com o
  prazo — [`API.md`](../qualidade/API.md#4-pipeline-da-requisição)), para que o
  navegador **pare de esperar** a resposta velha.
- **O efeito que busca dados só dispara os pedidos**: o sinal de cancelamento nasce em
  `latestOnly`, dentro do caso de uso, e o hook não segura um `AbortController`. O pedido novo de
  uma coluna aborta o anterior dela, e é assim que o ensaio do `StrictMode` se resolve.
  **Ainda não há cancelamento ao desmontar**: `UseCases.loadScenes` não expõe um jeito de abortar o
  pedido em andamento, e o resultado que chega depois do desmonte atualiza um estado que ninguém
  mais lê, o que o React 19 aceita sem aviso. Fica como melhoria, e não como o padrão abaixo:

  ```tsx
  // presentation/board/useBoard.ts — o efeito de carga, como é hoje
  useEffect(() => {
    for (const { id } of steps) reload(id);
  }, [reload, steps]);
  ```

- **Em desenvolvimento, o `StrictMode` executa cada efeito duas vezes** (monta,
  desmonta, monta). **Verificado:** o efeito rodou 2 vezes, e a **primeira**
  execução saiu **abortada**. Isso é intencional e **não é um defeito a "consertar"**:
  é o ensaio de que o cancelamento funciona. **Nunca** se desliga o `StrictMode`
  para esconder uma requisição dupla em desenvolvimento.
- **Atualizar estado depois do desmonte não gera aviso no React 19**
  (verificado: nenhum `console.error`), então o defeito antigo "setState em
  componente desmontado" não aparece mais como alarme — mas o trabalho continua
  sendo **desperdício**, e a regra de cancelar ao desmontar continua valendo.
- **Requisições independentes saem juntas.** Como todo caso de uso devolve
  `Result` e **nunca rejeita** ([`ERROS.md`](../qualidade/ERROS.md)), `Promise.all`
  sobre as cargas **nunca rejeita**: a falha de uma não cancela as outras.

**Por quê:** a resposta velha vencendo a nova é a corrida mais comum e a menos
visível — só aparece com rede lenta, e o teste feliz, com rede instantânea, nunca a
reproduz.

---

## 4. Ordem das Escritas e Duplo Envio

Escritas têm um problema a mais que leituras: **a ordem em que chegam ao servidor
muda o resultado**. Mover uma cena da etapa 1 para a 2 e logo da 2 para a 3 são
dois `PATCH` com valores absolutos
([`API.md`](../qualidade/API.md#11-concorrência-idempotência-e-conflitos)); se o
segundo chegar antes do primeiro, o primeiro o **sobrescreve** e a cena termina na
etapa 2 — **a última gravação vence, e a última a chegar não é a última a sair**.

**Verificado:** com a primeira escrita lenta e a segunda rápida,

| | Ordem em que terminaram |
|---|---|
| Sem fila | 2º → 1º (a antiga termina por último e vence) |
| Fila por cena | 1º → 2º (a ordem de saída é a de chegada) |
| Cenas **diferentes** na fila | em paralelo: 2º → 1º, sem esperar uma pela outra |

A peça é uma **fila por chave**, `serialByKey`, em que a chave é o id da cena: **uma
escrita por vez para a mesma cena**, e cenas diferentes não esperam umas pelas
outras.

```ts
// application/async/serialByKey.ts — uma escrita por vez para a mesma chave
export const serialByKey = (): SerialRunner => {
  const tails = new Map<string, Promise<void>>();            // estado confinado na fábrica
  return (key, task) => {
    const previous = tails.get(key) ?? Promise.resolve();   // a cauda nunca rejeita
    const next = previous.then(() => task());                // roda depois da anterior, falhe ou não
    tails.set(key, next.then(() => undefined, () => undefined));
    return next;
  };
};
```

`SerialRunner` é o tipo da função. `serializedBySceneId(serial, useCase)` faz um caso de
uso de escrita passar pela fila com o id da cena do pedido como chave, e a **composição**
cria **uma** fila e a dá ao `moveScene` e ao `updateScene`: a regra "toda escrita de uma
cena passa pela fila" vale por construção, sem que cada caso de uso ou tela precise
lembrar dela. A tarefa só começa na vez dela, e é aí que o caso de uso lê o relógio.

**Regras:**

- **Toda escrita de uma cena passa por `serialByKey(sceneId, …)`**: mover, editar,
  reordenar. Criar não precisa (o id é novo).
- **Se uma escrita falha, as seguintes da mesma cena que dependiam dela caem**: a
  pré-condição delas ("estava na etapa 2") deixou de valer. O reducer as descarta
  junto (seção 5), e a coluna é recarregada.
- **Duplo envio**: o controle que dispara uma escrita **fica desabilitado enquanto
  ela está pendente**, **e** o caso de uso é seguro sem isso — porque a fila serializa
  e o `PATCH` é absoluto, repetir não muda o resultado final. **Não se confia só no
  botão desabilitado**: ele cobre o clique, e não o atalho de teclado nem um
  segundo componente.
- **A fila é ordem, não garantia de correção.** Ela vale **dentro desta aba**. Duas
  abas, ou duas pessoas, ainda podem sobrescrever uma à outra — e a única proteção
  para isso é a **versão e o `409` do servidor**
  ([`API.md`](../qualidade/API.md#11-concorrência-idempotência-e-conflitos)). O
  `json-server` do desafio **não detecta** conflito (a última gravação vence): é um
  limite declarado ([`SEGURANCA.md`](../qualidade/SEGURANCA.md#10-riscos-conhecidos-e-fora-de-escopo)),
  e não motivo para o cliente fingir que garante o que não garante.
- **Reordenar é uma sequência de escritas**, uma por cena afetada, **em ordem e
  parando na primeira falha**; qualquer falha recarrega a coluna.
  Paralelizar (com limite) é otimização **depois da medição**, e não antes.

**Por quê:** é o equivalente, no cliente, de um lock sobre o recurso: não porque o
cliente possa garantir a verdade — não pode —, mas porque **sem ordem de saída
nem a boa-fé do servidor ajuda**.

---

## 5. Atualização Otimista e o Desfazer

A regra do README é que a tela **não mostre como salvo o que não foi**
([`ERROS.md`](../qualidade/ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)). Há
duas políticas, e a escolha é **por operação**:

| Operação | Política | Por quê |
|---|---|---|
| **Mover** e **reordenar** (arrastar) | **otimista, com desfazer** | o cartão precisa seguir a mão: esperar a rede para mover seria uma interface quebrada |
| **Editar** (modal) e **criar** | **só depois de confirmar** | há um botão "Salvar" e um estado "Salvando…"; nada a mostrar antes |

**O código inicial fazia a pior combinação:** a movimentação era **otimista sem
confirmação e sem desfazer** (a cena mudava de coluna na tela e a API nunca era
chamada). A regra aqui é: **o que aparece antes da confirmação está marcado como
pendente, e some se a gravação falhar.**

### O modelo: confirmado + pendentes

O estado do quadro guarda **dois** conjuntos: o que o servidor **confirmou** e as
operações **pendentes**. O que a tela mostra é o confirmado com os pendentes
aplicados por cima:

```ts
// domain/board/state/BoardState.ts — o estado é do domínio do quadro, e não de React
export interface BoardState {
  readonly confirmed: Board;                       // o que o servidor confirmou
  readonly pending: readonly PendingMove[];        // o que a pessoa fez e ainda não foi confirmado
}

// domain/board/state/displayedBoard.ts — confirmado + pendentes, em ordem
export const displayedBoard = ({ confirmed, pending }: BoardState): Board =>
  pending.reduce((board, move) => moveSceneTo(board, move.sceneId, move.placement), confirmed);

// ações: começar (entra em `pending`), confirmar (vai para `confirmed`), falhar (sai de `pending`)
```

**Por que não "restaurar o estado de antes":** um *snapshot* ingênuo desfaz **também
o que era independente**. **Verificado** com duas operações pendentes, `m1` (cena
`a`, etapa 1→2) e `m2` (cena `b`, 1→2): quando `m1` falha, restaurar o estado de
antes de `m1` devolve `b` à etapa 1 — **desfazendo `m2`, que não falhou**. Com o
modelo de confirmado + pendentes, a falha de `m1` **só remove `m1`**:

| | `a` | `b` |
|---|---|---|
| Exibido com 3 pendentes (`m1`: a 1→2, `m2`: b 1→2, `m3`: a 2→3) | 3 | 2 |
| Depois de `m1` falhar (as da **mesma cena** depois dela caem) | **1** | **2** (`m2` intacta) |

**Regras:**

- **A falha remove a operação pendente e as seguintes da mesma cena**, e **nunca**
  as de outras cenas.
- **Toda falha de escrita mostra a mensagem** (`role="alert"`) **e recarrega a
  coluna** (`reloadsData`): o servidor é a verdade, e a tela volta a ela em vez de
  adivinhá-la.
- **O pendente é visível**: a cena movida e ainda não confirmada tem uma marca
  sutil (ex.: opacidade, ícone). A pessoa nunca confunde "arrastei" com "gravado".
- **O `confirm` aplica o resultado que o servidor devolveu**, e não o que se
  enviou ([`API.md`](../qualidade/API.md#8-verbos-recursos-e-códigos-de-status)).
- **O reducer é puro e testável sem React**: começar, confirmar e falhar são
  funções do domínio do quadro, cada uma em seu arquivo.

### `useOptimistic` foi avaliado e não foi adotado

O React 19 traz `useOptimistic`. **Verificado:** ele mostra o valor otimista
**durante** a ação assíncrona e **reverte sozinho ao fim**, se o estado base não
mudou. Serve para um caso simples, mas:

- **o desfazer é amarrado ao fim da transição**, e não a cada operação: com várias
  operações em voo (o nosso caso, ao arrastar rápido), não há como falhar **uma**
  sem afetar o que já foi confirmado;
- **a lógica de desfazer fica dentro do React**, e a regra mais delicada do
  quadro passa a depender do ciclo de vida do componente, em vez de ser uma função
  pura testada à parte.

A alternativa — o reducer com confirmado + pendentes — é explícita, testável e
serve a várias operações simultâneas. A decisão é revisitável (seção "Decisões").

**Por quê:** o desfazer correto não é "voltar atrás", é **recalcular a partir do
que é verdade**. Um *snapshot* é a resposta fácil, e é a que desfaz o que ninguém
pediu para desfazer.

---

## 6. Cancelar Não É Desfazer

No navegador o cliente **pode cancelar** (`AbortController`), diferente de um
servidor que não tem como parar uma thread. Mas cancelar interrompe **a espera do
cliente**, **não** o que o servidor já recebeu.

**Verificado** com um `PATCH` abortado em dois momentos:

| Quando o cliente abortou | O que o cliente viu | O servidor aplicou? |
|---|---|---|
| **Antes** de o servidor processar o pedido | `AbortError` | **não** |
| **Depois** de o servidor processar, antes de a resposta chegar | `AbortError` | **sim** |

O cliente vê **exatamente o mesmo** `AbortError` nos dois casos e **não tem como
saber** qual aconteceu. Por isso:

- **Leitura é cancelável**, e cancelar é seguro: `latestOnly` e a limpeza dos
  efeitos a cancelam sempre.
- **Escrita não é cancelada por desmonte nem por nova carga.** Uma escrita que já
  saiu **termina**; o resultado é aplicado se a tela ainda existe e, se não existe,
  é só registrado. Quem monta de novo **recarrega** a verdade.
- **Uma escrita que estourou o prazo (`TimeoutError`) ou foi abortada tem
  desfecho DESCONHECIDO.** Ela vira `NetworkFailure` com a mensagem de que **não
  foi possível confirmar**, a coluna é **recarregada** (para o cliente descobrir o
  que aconteceu) e **nada é repetido automaticamente**: repetir um `PATCH` que
  talvez tenha sido aplicado é seguro **só** porque ele é absoluto, e mesmo assim
  quem decide é a pessoa ([`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#9-timeouts-e-limites)).
- **Cancelar não é falha.** Um `AbortError` provocado por **nós** (`superseded`,
  desmonte) **não** vira erro, não vai à tela e **não** é registrado como erro; é
  uma informação de depuração. Um `AbortError` que **não** foi pedido por nós não
  existe: o prazo é `TimeoutError`.
- **Toda espera tem prazo** (`AbortSignal.timeout` em toda chamada). Esperar
  para sempre é o pior dos mundos: a tela fica em "carregando" sem mensagem.

**Ambiente de teste.** O `fetch` real do Node **recusa** o `AbortSignal` do
`jsdom` — verificado: `TypeError: RequestInit: Expected signal … to be an instance
of AbortSignal` —, e funciona no ambiente `node`. Por isso os **testes de
integração do adaptador HTTP rodam em ambiente `node`** (não em `jsdom`), como
registrado em [`TESTES.md`](../qualidade/TESTES.md#3-tipos-de-teste); os testes de
componente usam a porta fake e não passam por `fetch`.

**Por quê:** "cancelei, então não aconteceu" é a suposição que duplica ou perde
uma gravação. O que cancelar dá ao cliente é **parar de esperar**, e nada mais.

---

## 7. Sem Estado Global Mutável

Nenhuma variável global mutável em nenhuma camada: todo estado é passado
explicitamente, por parâmetro ou por contexto.

| Armadilha | Por que quebra | Regra |
|---|---|---|
| **`let`/`var` em escopo de módulo** | estado global com outro nome, compartilhado por toda a aplicação e por todos os testes | proibido |
| **`new Map()` / `new Set()` em escopo de módulo** | um "cache" ou "registro" mutável: dado velho, vaza entre testes | proibido; o estado de dados mora no reducer |
| **Variável de módulo que guarda "o último"** (pedido, id, token) | a resposta de uma tela vaza para a seguinte | o dado viaja por parâmetro |
| **Singleton com efeito ao importar** (`const client = createClient()`) | executa antes de qualquer teste poder trocá-lo | a composição o cria e o injeta ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#7-raiz-de-composição-única)) |
| **`useRef` guardando dado de negócio** | muda sem renderizar; fica desatualizado em relação à tela | `useRef` só para "o valor mais recente", nunca para dado exibido |
| **Mutação do estado do React** (`state.items.push(…)`) | não renderiza, e quebra a comparação de identidade do `memo` | o reducer devolve um valor novo ([`VALORES.md`](../codigo/VALORES.md#7-coleções-imutáveis-em-superfície-pública)) |
| **Ouvinte de evento sem remoção** | cada montagem acrescenta mais um (o `storage` do código inicial) | todo `addEventListener` tem o `removeEventListener` no mesmo efeito |
| **Temporizador sem limpeza** | continua depois do desmonte | `clearTimeout`/`clearInterval` no retorno do efeito |

**O estado mutável confinado numa fábrica é permitido, e é a exceção declarada.**
`latestOnly` e `serialByKey` guardam estado mutável (`current`, `tails`), mas **dentro
do fechamento de uma fábrica**, com **dono** (a composição cria **uma instância** e a
injeta) — não em escopo de módulo. O que a regra proíbe é o estado que **qualquer
um** alcança por `import`.

**O estado do quadro tem um único escritor**: o reducer. Nenhum componente nem
hook escreve no quadro por outro caminho.

**O domínio já é seguro por construção:** tipos imutáveis, funções puras, coleções
`readonly` — **não há como** duas partes corromperem uma `Scene`, porque nenhuma
consegue mudá-la; "alterar" devolve outra cena.

### Verificação mecânica

A regra é **verificável**, no mesmo estilo dos outros testes de arquitetura:
`noModuleLevelMutableState` lê a árvore sintática de `src/` e falha se encontrar,
**em escopo de módulo**, um `let`, um `var` ou um `new Map`/`new Set`/`new WeakMap`/
`new WeakSet`. **Verificado:** o protótipo acusou os quatro casos plantados e
**ignorou** as constantes, as tabelas `as const` e o estado confinado dentro de
fábricas e de hooks. **Limite declarado:** literais de objeto e de array em escopo
de módulo (as nossas tabelas de dados) **não** são acusados — a garantia é o tipo
`readonly`/`Readonly` e a revisão.

**Por quê:** estado global mutável é a causa mais comum de bugs de reentrância e de
ordem — e é também a condição de as peças serem testáveis sem subir o aplicativo
inteiro.

---

## 8. Nenhuma Assincronia Implícita

O projeto **não cria trabalho que ninguém espera**. Tudo o que criaria
assincronia nova é proibido **sem registro prévio no inventário**:

| Construção | Por que cria assincronia escondida |
|---|---|
| Promessa **sem `await`, sem retorno e sem tratamento** ("flutuante") | a falha some em silêncio; vira `unhandledrejection` |
| `array.forEach(async …)` | não espera ninguém, e a falha não volta ([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md#i3-efeito-colateral-por-item)) |
| `useEffect(async () => …)` | devolve uma promessa onde o React espera uma função de limpeza |
| `setTimeout`, `setInterval`, `requestAnimationFrame` em laço | trabalho de fundo sem dono nem fim |
| `addEventListener` sem `removeEventListener` | vaza a cada montagem |
| `Promise.race` sem cancelar a perdedora | a perdedora continua rodando |
| Web Worker, `BroadcastChannel`, evento `storage` | outra thread ou outra aba: concorrência real |
| `navigator.sendBeacon`, requisição "dispara e esquece" | sem dono, sem prazo, sem observador |

**Regras:**

- **Nenhuma construção da tabela entra em código de produção** sem linha prévia no
  inventário (seção 9), com dono, limite e teste.
- **Nenhuma promessa sem dono**: toda promessa é aguardada, devolvida ou convertida
  em `Result` — e, se for **de propósito** deixada sem espera (um efeito), é
  marcada com `void` e tem **tratamento dentro dela**. A regra de lint que acusa a
  promessa flutuante está em [`BUILD.md`](../qualidade/BUILD.md).
- **Nenhum polling.** O quadro **não** consulta o servidor em intervalo: a carga é
  explícita (ao abrir, ao recarregar, depois de uma falha).
- **Nenhuma espera por tempo** (`setTimeout` com número escolhido) em código de
  produção para "dar tempo"; em teste, a mesma proibição
  ([`TESTES.md`](../qualidade/TESTES.md#13-determinismo--nada-de-flaky)).
- **Dados no efeito, ações no evento.** O `useEffect` só **sincroniza** com o
  mundo de fora (a carga inicial, uma assinatura). O que a pessoa **faz** (mover,
  salvar) é disparado **pelo manipulador do evento**, que chama o caso de uso — e
  não por um efeito que "reage a uma mudança de estado".

```tsx
// CORRETO — a ação nasce no evento; o efeito só carrega e limpa
const onDragEnd = (event: DragEndEvent) => void moveScene(commandFrom(event));

// ERRADO — "otimização" que dispara a escrita num efeito que observa o estado: roda a cada render relevante
useEffect(() => { if (state.dirty) void save(state.scene); }, [state]);

// ERRADO — promessa lançada e esquecida: sem dono, sem prazo, sem observador
useEffect(() => { fetch(url); }, []);
```

**Por quê:** `forEach(async …)` e a promessa solta são as formas mais comuns de
introduzir assincronia **sem perceber que a introduziu** — uma palavra a mais, e a
falha deixa de voltar para quem a causou.

---

## 9. Inventário de Assincronia

Nenhuma assincronia nova existe no código antes de ter, aqui, **um dono e um
limite**. A tabela é o inventário **completo** do aplicativo; a que não couber em
nenhuma linha entra **no mesmo PR** que cria o código.

| Assincronia | Dono — quem cria | Estado compartilhado? | Limite / prazo |
|---|---|---|---|
| **Carga das produções** | hook `useProductions` | o estado no reducer da tela | `latestOnly`; cancela ao desmontar; `REQUEST_TIMEOUT_MS` |
| **Carga de cada coluna** (cenas por etapa) | hook `useBoard` | o `confirmed` do reducer do quadro | `latestOnly` **por coluna**; cancela ao desmontar; página com teto ([`API.md`](../qualidade/API.md#9-paginação-filtros-e-ordenação)); prazo |
| **Escrita: mover cena** | caso de uso `moveScene` | `pending` do reducer | `serialByKey(sceneId)`; **não** é cancelada por desmonte; prazo; falha → recarrega a coluna |
| **Escrita: editar cena** | caso de uso `updateScene` | — (confirma antes de refletir) | `serialByKey(sceneId)`; prazo; botão desabilitado enquanto pendente |
| **Escrita: criar cena** | caso de uso `createScene` | — (confirma antes de refletir) | id gerado pelo cliente; prazo; sem repetição automática |
| **Escrita: reordenar** | caso de uso `moveScene` (o mesmo de mover) | `pending` do reducer | **uma** escrita, na cena movida (a posição é uma chave de ordem); `serialByKey`; recarrega a coluna |
| **Captura global de erros** (`error`, `unhandledrejection`) | `composition/bootstrap` | **nenhum** (só registra) | **instalada uma vez**; um ponto por canal ([`ERROS.md`](../qualidade/ERROS.md#3-proibição-de-captura-genérica--e-as-duas-portas-de-conversão)) |
| **Sensores de arrastar** | a biblioteca `@dnd-kit` | do `dnd-kit`, **não nosso** | atraso e tolerância ([`DRAG_ACTIVATION_DELAY_MS`](../qualidade/PERFORMANCE.md#1-sem-renderização-desnecessária)) |
| **Prazo de cada requisição** | `httpClient` | **nenhum** | `AbortSignal.timeout` em **toda** chamada |

**Não há mais nada.** Nenhum polling, `setInterval`, Web Worker, `BroadcastChannel`,
evento `storage` nem serviço de fundo. (O ouvinte de `storage` do código inicial
**sai**: nada gravava no `localStorage` para ele existir.)

**Regras:**

- **Sem assincronia sem dono.** Dono é quem cria e quem encerra — nomeado. "Tem uma
  requisição voando em algum lugar" não passa por revisão.
- **Sem criador anônimo.** Toda operação nasce num ponto rastreável: um caso de uso
  ou um efeito de um hook nomeado.
- **Trocou o dono, trocou o limite**, e a mudança é documentada no mesmo PR.
- **Toda operação carrega o identificador da ação** (`ActionId`), de modo que o log
  mostre, em ordem, o que aconteceu a cada gesto da pessoa
  ([`OBSERVABILIDADE.md`](OBSERVABILIDADE.md)).

---

## 10. Testes Assíncronos

A regra de **como escrever** está em
[`TESTES.md`](../qualidade/TESTES.md#13-determinismo--nada-de-flaky) e não se
repete aqui: **promessas controladas à mão** (`deferred`), **a ordem de resolução
é do teste**, **nenhum `setTimeout` de número escolhido**, **invariante** (não
entrelaçamento), e o teste **tem que falhar se a proteção for removida**.

O que este documento acrescenta é **o que cada teste prova**:

| Teste | Prova |
|---|---|
| `latestOnly` — resposta velha chega depois | com duas leituras e a antiga resolvida por último, a tela mostra **a nova**; **sem** `latestOnly` mostra a antiga (verificado) |
| `serialByKey` — mesma cena | a segunda escrita só **começa** depois de a primeira terminar, mesmo que a primeira seja lenta |
| `serialByKey` — cenas diferentes | escritas de cenas diferentes **não** esperam umas pelas outras |
| Reducer — falha de uma operação | a falha de `m1` remove `m1` e as seguintes **da mesma cena**, e **mantém** `m2` de outra cena (verificado) |
| `moveScene` — escrita recusada | o quadro volta ao confirmado, o `alert` aparece, a coluna é recarregada |
| Hook — desmontar durante a carga | o pedido é abortado e **nenhum estado** é atualizado |
| Hook em `StrictMode` | a primeira execução do efeito é abortada e a segunda prevalece (verificado) |
| `httpClient` — prazo | uma resposta além do prazo devolve `NetworkFailure`, e a coluna é recarregada |
| **Escrita abortada** | o cliente trata o desfecho como **desconhecido**: recarrega, **não** repete e **não** mostra erro de sistema (o servidor pode ter aplicado, verificado) |
| `captureGlobalErrors` | erro de `window` e promessa rejeitada viram evento crítico |
| `noModuleLevelMutableState` | nenhum `let`/`var`/`new Map`/`new Set` em escopo de módulo (verificado) |

**Provado por mutação**, que é o que separa um teste assíncrono de um decorativo:

- **Sem `latestOnly`**, o teste da resposta velha **cai**: a tela mostra a
  resposta antiga. É a prova de que o teste exercita a corrida (com a ordem de
  resolução forçada pelo teste, e não por tempo).
- **Sem `serialByKey`**, a escrita lenta termina **depois** da rápida e a cena
  fica na etapa errada, e o teste **cai**.
- **Com "restaurar o snapshot" no lugar do modelo de pendentes**, o teste do
  reducer **cai**: `m2` é desfeita sem ter falhado.

**Onde roda cada um:** o que passa por `fetch` real (o adaptador contra o servidor)
roda em ambiente **`node`**; o resto (reducer, hooks, componentes) roda em `jsdom`
([seção 6](#6-cancelar-não-é-desfazer)).

*(Entram na tabela da seção 14 de [`TESTES.md`](../qualidade/TESTES.md).)*

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Mover a cena só na tela, sem gravar (o código inicial) | otimista **com** gravação, confirmação e desfazer (seção 5) |
| Ler estado, `await`, escrever com base no que leu | o reducer decide sobre o estado de agora (seção 2) |
| Buscar sem cancelar nem ordenar | `latestOnly` e cancelamento ao desmontar (seção 3) |
| Desligar o `StrictMode` para esconder a requisição dupla | é o ensaio do cancelamento; corrigir a limpeza (seção 3) |
| Escritas da mesma cena em paralelo | `serialByKey(sceneId)` (seção 4) |
| Confiar só no botão desabilitado contra o duplo envio | caso de uso seguro por si (fila + `PATCH` absoluto) (seção 4) |
| Fingir que a fila do cliente garante a correção | a garantia é a versão e o `409` do servidor (seção 4) |
| Restaurar o *snapshot* ao falhar | confirmado + pendentes; a falha remove só a sua operação (seção 5) |
| Esconder a falha de uma operação otimista | mensagem, desfazer e recarregar a coluna (seção 5) |
| `useOptimistic` para várias operações simultâneas | o reducer com pendentes (seção 5) |
| Abortar uma escrita e supor que ela não aconteceu | o desfecho é desconhecido: recarregar (seção 6) |
| Repetir uma escrita sozinho após o prazo | só a pessoa repete (seção 6) |
| Tratar `AbortError` provocado por nós como erro | `superseded`: sem tela, sem erro, sem log de falha (seção 6) |
| Variável de módulo (`let`, `new Map`) como estado | estado no reducer; estado confinado só em fábricas com dono (seção 7) |
| `useRef` guardando dado de negócio | `useRef` só para "o valor mais recente" (seção 7) |
| Ouvinte ou temporizador sem limpeza | remover no retorno do efeito (seção 7) |
| `forEach(async …)`, `useEffect(async …)`, promessa solta | `for…of` com `await`; função de limpeza; `void` com tratamento (seção 8) |
| Escrita disparada por um efeito que observa o estado | a ação nasce no manipulador do evento (seção 8) |
| Polling, `setInterval` | carga explícita (seção 8) |
| Teste de corrida com `setTimeout` | `deferred`, com a ordem do teste (seção 10) |
| Teste de adaptador com `fetch` real em `jsdom` | ambiente `node` (seção 6) |
| Assincronia nova descoberta em revisão | descrita aqui, no mesmo PR (seção 9) |

---

## Checklist

Antes de escrever (ou revisar) código que toque assincronia:

- [ ] Nenhum `useEffect`, `setTimeout`, `setInterval`, ouvinte, Worker ou `Promise.all` entrou sem linha no inventário (seção 9)?
- [ ] Toda leitura repetível passa por `latestOnly`, e todo efeito que busca cancela ao desmontar?
- [ ] Toda escrita de uma cena passa por `serialByKey(sceneId)`, e a falha recarrega a coluna?
- [ ] Nada que dependa de um valor lido antes de um `await` é aplicado sem passar pelo reducer?
- [ ] A operação otimista usa confirmado + pendentes, mostra o pendente e remove **só** a sua operação ao falhar?
- [ ] Edição e criação só refletem na tela depois de confirmadas?
- [ ] Nenhuma escrita é cancelada por desmonte, e uma escrita de desfecho desconhecido recarrega em vez de repetir?
- [ ] `AbortError` provocado por nós não vira erro nem aparece na tela?
- [ ] Toda requisição tem prazo, e nenhuma repete escrita sozinha?
- [ ] Nenhum `let`, `var`, `new Map` ou `new Set` em escopo de módulo; nenhum estado mutável fora de fábrica com dono?
- [ ] Nenhum `forEach(async)`, `useEffect(async)` ou promessa sem dono?
- [ ] As ações nascem nos manipuladores de evento, e os efeitos só sincronizam?
- [ ] O teste de corrida força a ordem de resolução e **falha sem a proteção**?
- [ ] O adaptador com `fetch` real é testado em ambiente `node`?
- [ ] O `noModuleLevelMutableState` continua passando?
- [ ] O inventário da seção 9 foi atualizado no mesmo PR?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| **O último pedido vence** (`latestOnly`), com cancelamento do `fetch` | deixar a resposta mais lenta decidir | verificado: sem proteção a resposta velha sobrescreve a nova |
| **Uma escrita por vez por cena** (`serialByKey`); cenas diferentes em paralelo | escritas livres | verificado: a escrita lenta termina por último e vence |
| Mover e reordenar **otimistas com desfazer**; editar e criar **só após confirmar** | tudo otimista; tudo confirmado | o arrastar precisa seguir a mão, e o modal tem estado "Salvando…" |
| **Confirmado + pendentes** no reducer | restaurar o *snapshot*; `useOptimistic` | verificado: o *snapshot* desfaz o independente; `useOptimistic` amarra o desfazer ao fim da transição |
| **Escrita não é abortada** por desmonte; desfecho de escrita abortada é **desconhecido** (recarregar, não repetir) | abortar tudo; repetir sozinho | verificado: abortar depois de o servidor processar **aplica** a mudança, e o cliente vê o mesmo `AbortError` |
| Falha de qualquer escrita **recarrega a coluna** | adivinhar o estado | o servidor é a verdade |
| Sem estado de módulo mutável; estado confinado só em **fábricas com dono** | `let`/`Map` de módulo | estado global alcançável por `import` quebra a ordem e os testes |
| Teste de arquitetura `noModuleLevelMutableState` (`let`, `var`, `new Map/Set`) | confiar na revisão | verificado: detecta os casos sem acusar o estado confinado |
| Sem polling, Worker, `BroadcastChannel` nem `storage`; **ouvinte `storage` do código inicial removido** | manter | nada gravava no `localStorage`; o ouvinte nunca era removido |
| Testes de adaptador com `fetch` real em ambiente **`node`** | `jsdom` | verificado: o `fetch` do Node recusa o `AbortSignal` do `jsdom` |
| Não adotar `use()`/Suspense/Actions do React 19 agora | adotar | os casos de uso devolvem `Result`, e as Actions pressupõem erro por exceção; reavaliar com mais entidades |

---

**[Fim da suíte de padronização]**

**Voltar ao:** [Índice Principal](../../PADRONIZACAO_INDEX.md)
