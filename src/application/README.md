# application

Camada de aplicação: o que o sistema **faz** com as regras do domínio. Cada caso de uso junta peças do
domínio numa operação que a interface pede (mover uma cena, por exemplo), na ordem certa e parando no
primeiro passo que falha. **Depende só de `domain`**: não importa `infrastructure`, `presentation` nem
`composition`, nem React, nem o navegador, nem pacote nenhum. A regra é verificada por teste, não por
convenção: `dependencyRule` lê os `import` de cada arquivo e falha se aparecer qualquer coisa fora de
`domain` e da própria camada.

A camada **não decide regra de negócio** (isso é do domínio) e **não conhece como se fala com o
servidor** (isso é de um adaptador). Ela recebe as portas que precisa por parâmetro, numa fábrica, e
devolve a função pronta. Por isso um teste a exercita com uma implementação em memória da porta, sem
rede e sem preparar ambiente.

## Propósito

Dá à interface as operações do quadro, cada uma como uma função que devolve um `Result` e nunca lança.
Uma falha é o valor da promessa, e não uma exceção: quem chama é obrigado, pelo tipo, a tratar cada
caso.

- **`production/loadProductions`** — carregar as produções, que a pessoa escolhe para abrir o quadro.
  O caso de uso cria um `ActionId` por busca, pede a lista à porta `ProductionFetcher` com o
  `AbortSignal` de quem pediu e devolve as produções como o servidor as entregou, ou a falha
  (`NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse`). Nenhuma produção é uma lista vazia,
  e não um erro. O resultado é registrado **quando já é conhecido**, **um evento por busca**:
  `productions.loaded` (`info`), com o gesto e quantas vieram, e `productions.load_failed`, no nível
  da categoria, com o gesto, o código e a categoria; nenhum evento leva nomes, descrições, a
  mensagem do erro nem o corpo da resposta. Se o sinal já foi abortado quando o resultado chega, uma
  busca mais nova superou esta, e o resultado, lista ou falha, vira só `productions.load_superseded`
  (`debug`). `LoadLatestProductions` é o tipo do caso de uso com `latestOnly`, em que a última busca
  vence, e a composição o entrega em `UseCases`.
- **`scene/moveScene`** — mover uma cena para onde foi solta, e gravar. É uma operação só para os dois
  gestos, porque os dois são a mesma escrita: soltar sobre outra etapa e soltar noutro lugar da mesma
  coluna mudam a `step` e a `position` da cena. O pedido (`MoveSceneCommand`) traz a cena, o alvo da
  soltura (`DropTarget`, do domínio) e as etapas da produção, e o alvo sabe calcular o lugar. Os
  passos, nesta ordem: calcular o lugar, conferir com `placeScene` que o fluxo da produção permite, carimbando a atualização com o instante da
  porta `InstantSource` (mover é atualizar), e gravar pela porta `ScenePlacementSaver`. O
  primeiro que falha encerra a operação, e **nada é gravado depois dele**: uma etapa pulada ou uma
  posição sem espaço nunca chegam ao servidor. A cena devolvida é a que o servidor confirmou, e é só a
  partir dela que o estado da interface deve mudar. `MoveSceneError` é a união das falhas possíveis:
  `InvalidTransition`, `NoRoomForPosition` e `InvalidPosition` (antes de gravar), e
  `SceneGatewayError` (`SceneNotFound`, `NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse`,
  depois de tentar). Cada gesto cria um `ActionId` (pela porta `IdSource`), que vai à gravação e a
  todos os eventos do gesto, e o resultado é registrado **quando já é conhecido**, olhando-o sem
  alterá-lo: `scene.moved` (`info`) quando o servidor confirma, com o gesto, a cena e as etapas de
  origem e de destino; `scene.move_rejected` quando não aconteceu, com o gesto, a cena, o código do
  erro e a categoria, e no nível da categoria (`info` para uma regra, `warn` para uma cena que sumiu,
  `error` para uma falha do servidor). O evento nunca leva a mensagem do erro, o corpo da resposta nem
  a cena inteira. Cada evento é uma peça só, `sceneMoved` e `sceneMoveRejected`.

- **`scene/loadScenes`** — carregar uma página de cenas de uma coluna. A consulta (`ScenePageQuery`, do
  domínio) traz a produção, a etapa, a página e o tamanho, e a paginação é do servidor: cada coluna pede a sua
  página, e a lista nunca é buscada inteira. O caso de uso cria um `ActionId` por busca (pela porta
  `IdSource`), pede a página à porta `SceneFetcher` e devolve a `ScenePage` (as cenas na ordem da
  coluna e o total da coluna) como o servidor a entregou, ou a falha (`NetworkFailure`,
  `UnexpectedStatus` ou `MalformedResponse`). Uma coluna vazia é uma página sem cenas e total zero, e
  não um erro. O resultado é registrado **quando já é conhecido**, olhando-o sem alterá-lo, e **um
  evento por busca, e não um por cena**: `scenes.loaded` (`info`), com o gesto, a coluna, quantas
  cenas vieram e o total, e `scenes.load_failed`, no nível da categoria (uma falha do servidor é
  `error`), com o gesto, a coluna, o código do erro e a categoria. Nenhum evento leva as cenas, a
  mensagem do erro nem o corpo da resposta. Cada evento é uma peça só, `scenesLoaded` e
  `scenesLoadFailed`. O caso de uso recebe também o `signal` de cancelamento e o entrega ao servidor:
  se ele já foi abortado quando o resultado chega, um pedido mais novo da mesma coluna superou este,
  e o resultado, página ou falha, vira só `scenes.load_superseded` (`debug`, com o gesto e a coluna,
  em `scenesLoadSuperseded`), nunca `scenes.loaded` nem `scenes.load_failed`; quem cancelou descarta
  o resultado, que o caso de uso devolve como veio.

- **`scene/loadSceneTotal`** — contar as cenas de uma produção, em todas as etapas. O caso de uso
  (`createLoadSceneTotal`) pede o total à porta `SceneCounter`, com o `ActionId` e o
  `signal`, e devolve o `TotalCount` ou a falha tipada. Registra um evento por contagem:
  `scenes.total_loaded` (`info`), com o gesto, a produção e o total, e `scenes.total_load_failed`, no
  nível da categoria do erro, sem a mensagem; com o sinal abortado, só `scenes.total_load_superseded`
  (`debug`). `LoadLatestSceneTotal` é o tipo do `loadSceneTotal` em que o último pedido da mesma
  produção vence, e produções diferentes não se superam.
- **`scene/createScene`** — criar uma cena e gravar. O pedido (`CreateSceneCommand`) traz o que a
  pessoa escreveu (`NewScene`, do domínio, já com valores do domínio), a produção do quadro em que ela
  criou e a primeira coluna, como a tela a tem; não há id, etapa nem carimbo nele. Os passos: gerar o id da cena pela porta
  `IdSource` (e conferi-lo com `parseSceneId`), calcular a posição do fim da coluna com
  `endOfColumn`, montar a cena com `sceneFromDraft` (a etapa da coluna, que é a primeira da produção, e os dois carimbos no instante da
  porta `InstantSource`) e gravar pela porta `SceneCreator`. Um id novo que não vale ou uma posição
  que não cabe recusam sem chamar o servidor. A cena devolvida é a que o servidor confirmou, ou a
  falha (`InvalidSceneId`, `NoRoomForPosition`, `InvalidPosition`, `NetworkFailure`,
  `UnexpectedStatus` ou `MalformedResponse`), e é só a partir dela que o estado da interface deve
  mudar. O id é do cliente e vai na gravação, e a gravação nunca é repetida sozinha. A posição vale
  para as cenas que a coluna traz: uma que o servidor tem e a coluna não carregou pode ficar depois
  da nova. O resultado é registrado **quando já é conhecido**: `scene.created` (`info`), com o gesto,
  a cena e a etapa, e `scene.create_rejected`, no nível da categoria do erro, com o gesto, o código
  e a categoria. Nenhum evento leva o título, a mensagem do erro nem o corpo da resposta. Cada
  evento é uma peça só, `sceneCreated` e `sceneCreateRejected`. Criar não entra na fila de escritas
  de uma cena: o id é novo, e não há outra escrita da mesma cena a ordenar. Está em `UseCases`, e a
  composição o monta com o `httpSceneCreator`.
- **`scene/updateScene`** — editar os campos de uma cena (título, descrição, episódio e local) e
  gravar. O pedido (`UpdateSceneCommand`) traz a cena e o que a pessoa mudou (`SceneChanges`, do
  domínio), já com valores do domínio: a leitura e a validação do texto digitado vêm antes. Não há
  carimbo nem lugar no pedido: o `updatedAt` é do sistema, e a etapa e a posição mudam por
  `moveScene`. Os passos: aplicar a edição com `editScene`, carimbando a atualização com o instante
  da porta `InstantSource`, e gravar pela porta `SceneSaver`. Uma edição sem nenhum campo devolve a
  cena como está, sem gravar, sem carimbar, sem registrar e sem gastar um `ActionId`. A cena
  devolvida é a que o servidor confirmou, ou a falha (`SceneNotFound`, `NetworkFailure`,
  `UnexpectedStatus` ou `MalformedResponse`), e é só a partir dela que o estado da interface deve
  mudar. O resultado é registrado **quando já é conhecido**: `scene.updated` (`info`), com o gesto, a
  cena e os **nomes** dos campos alterados, e `scene.update_rejected`, no nível da categoria do erro
  (uma cena que sumiu é `warn`, uma falha do servidor é `error`), com o gesto, a cena, o código, a
  categoria e os nomes dos campos. Nenhum evento leva os valores, a mensagem do erro nem o corpo da
  resposta. Cada evento é uma peça só, `sceneUpdated` e `sceneUpdateRejected`.

- **`async`** — a ordem das escritas. `serialByKey` cria uma fila por chave: **uma tarefa por vez para a
  mesma chave**, na ordem em que chegaram, e chaves diferentes em paralelo. Sem ela, duas escritas da
  mesma cena, com a primeira lenta e a segunda rápida, terminariam fora de ordem, e a antiga
  sobrescreveria a nova. Uma tarefa que falha ou rejeita não trava as seguintes: a falha é de quem a
  chamou. O estado (a última tarefa de cada chave) mora no fechamento da fábrica, e a composição cria
  **uma** instância e a entrega a quem precisa; o tipo dela é `SerialRunner`. `serializedBySceneId`
  faz um caso de uso de escrita passar pela fila com o id da cena do pedido como chave, e a tarefa só
  começa na vez dela: é aí que o caso de uso lê o relógio e grava. A fila vale dentro desta aba: duas
  abas continuam podendo se sobrescrever, e só a versão e o `409` do servidor protegeriam disso.

  Para a leitura, `latestOnly` faz de uma operação uma em que **o último pedido vence**, por chave (a
  coluna): ao começar um pedido, o anterior da mesma chave é abortado, e o resultado de um pedido
  superado, quando enfim chega, é descartado. O desfecho é um `Outcome`: `completed` com o valor, ou
  `superseded`, que **não é erro**: não vai à tela, não é registrado como falha e não atualiza o
  estado. Chaves diferentes não se superam. `run` recebe o `AbortSignal` do pedido, que chega até o
  `fetch`, e a requisição velha para de esperar; o descarte do resultado superado não depende
  disso, e vale mesmo que a resposta velha chegue. O estado
  (o último pedido de cada chave) mora no fechamento da fábrica, e a composição cria **uma**
  instância. `outcomeUnlessAborted` decide o desfecho de um pedido que acabou de esperar, e
  `LoadLatestScenes` é o tipo do `loadScenes` com essa proteção.

Na raiz, `UseCases` reúne os casos de uso (`loadProductions`, `loadScenes`, `loadSceneTotal`, `createScene`, `moveScene` e `updateScene`) numa só forma: é o que a
composição entrega à interface, que conhece os tipos e nunca a construção.

## Estrutura

Convenção aplicada em toda a camada: **uma pasta por operação, com tudo de um caso de uso junto**, e uma
peça por arquivo, com o nome do arquivo. Um caso de uso tem o tipo da função (`MoveScene`), as portas de
que precisa (`MoveSceneDeps`), o pedido (`MoveSceneCommand`), a união das falhas (`MoveSceneError`) e a
fábrica (`createMoveScene`), que recebe as portas e devolve a função pronta. Não há `index.ts`, nem
`export default`, e nenhum import sobe de pasta: usa-se `@/application/...` e `@/domain/...`. As
portas **não** moram aqui: o contrato é do domínio, e quem o implementa é a infraestrutura.

Saída real de `tree src/application --noreport`, com um comentário por arquivo. Regenere e cole aqui a
cada PR que mudar a árvore:

```text
src/application
├── README.md                                 # este arquivo
├── async                                     # a ordem das escritas e das leituras
│   ├── latestOnly.ts                         # o último pedido da chave vence, e o superado é descartado
│   ├── Outcome.ts                            # completed | superseded
│   ├── outcomeUnlessAborted.ts               # o desfecho de um pedido que acabou de esperar
│   ├── serialByKey.ts                        # a fábrica da fila: uma tarefa por vez para a mesma chave
│   ├── serializedBySceneId.ts                # um caso de uso de escrita na fila, com o id da cena
│   └── SerialRunner.ts                       # o tipo de quem roda tarefas em fila por chave
├── production                                # os casos de uso sobre produções
│   └── loadProductions                       # carregar as produções, em que a última busca vence
│       ├── createLoadProductions.ts          # a fábrica: recebe as portas, devolve a função pronta
│       ├── LoadLatestProductions.ts          # o tipo do caso de uso em que a última busca vence
│       ├── LoadProductions.ts                # o tipo da função do caso de uso
│       ├── LoadProductionsDeps.ts            # as portas: buscar, registrar o log e gerar o ActionId
│       ├── productionsLoaded.ts              # o evento productions.loaded: as produções chegaram
│       ├── productionsLoadFailed.ts          # o evento productions.load_failed, no nível da categoria
│       └── productionsLoadSuperseded.ts      # o evento productions.load_superseded: uma busca mais nova venceu
├── scene                                     # os casos de uso sobre cenas
│   ├── createScene                           # criar uma cena na primeira etapa, ao fim da coluna
│   │   ├── createCreateScene.ts              # a fábrica: recebe as portas, devolve a função pronta
│   │   ├── CreateSceneCommand.ts             # o que a pessoa escreveu, a produção e a primeira coluna
│   │   ├── CreateSceneDeps.ts                # as portas: gravar, registrar o log, gerar ids e a hora
│   │   ├── CreateSceneError.ts               # a união das falhas possíveis
│   │   ├── CreateScene.ts                    # o tipo da função do caso de uso
│   │   ├── sceneCreated.ts                   # o evento scene.created: o servidor confirmou
│   │   └── sceneCreateRejected.ts            # o evento scene.create_rejected, no nível da categoria
│   ├── loadScenes                            # carregar uma página de cenas de uma coluna
│   │   ├── createLoadScenes.ts               # a fábrica: recebe as portas, devolve a função pronta
│   │   ├── LoadScenesDeps.ts                 # as portas: buscar, registrar o log e gerar o ActionId
│   │   ├── LoadLatestScenes.ts               # o tipo do loadScenes em que o último pedido da coluna vence
│   │   ├── LoadScenes.ts                     # o tipo da função do caso de uso
│   │   ├── scenesLoaded.ts                   # o evento scenes.loaded: a página chegou
│   │   ├── scenesLoadFailed.ts               # o evento scenes.load_failed, no nível da categoria
│   │   └── scenesLoadSuperseded.ts           # o evento scenes.load_superseded: um pedido mais novo venceu
│   ├── loadSceneTotal                        # contar as cenas de uma produção
│   │   ├── createLoadSceneTotal.ts           # a fábrica: recebe as portas, devolve a função pronta
│   │   ├── LoadSceneTotalDeps.ts             # as portas: contar, registrar o log e gerar o ActionId
│   │   ├── LoadLatestSceneTotal.ts           # o tipo do loadSceneTotal em que o último pedido da produção vence
│   │   ├── LoadSceneTotal.ts                 # o tipo da função do caso de uso
│   │   ├── sceneTotalLoaded.ts               # o evento scenes.total_loaded: o total chegou
│   │   ├── sceneTotalLoadFailed.ts           # o evento scenes.total_load_failed, no nível da categoria
│   │   └── sceneTotalLoadSuperseded.ts       # o evento scenes.total_load_superseded: um pedido mais novo venceu
│   ├── moveScene                             # mover para outra etapa ou reordenar na coluna
│   │   ├── createMoveScene.ts                # a fábrica: recebe as portas, devolve a função pronta
│   │   ├── MoveSceneCommand.ts               # a cena e o alvo da soltura
│   │   ├── MoveSceneDeps.ts                  # as portas: gravar, registrar o log, gerar o ActionId e a hora
│   │   ├── MoveSceneError.ts                 # a união das falhas possíveis
│   │   ├── MoveScene.ts                      # o tipo da função do caso de uso
│   │   ├── sceneMoved.ts                     # o evento scene.moved: o servidor confirmou
│   │   └── sceneMoveRejected.ts              # o evento scene.move_rejected, no nível da categoria
│   └── updateScene                           # editar título, descrição, episódio e local
│       ├── createUpdateScene.ts              # a fábrica: recebe as portas, devolve a função pronta
│       ├── sceneUpdated.ts                   # o evento scene.updated: o servidor confirmou
│       ├── sceneUpdateRejected.ts            # o evento scene.update_rejected, no nível da categoria
│       ├── UpdateSceneCommand.ts             # a cena e o que a pessoa mudou
│       ├── UpdateSceneDeps.ts                # as portas: gravar, registrar o log, gerar o ActionId e a hora
│       └── UpdateScene.ts                    # o tipo da função do caso de uso
└── UseCases.ts                               # os casos de uso já montados, que a apresentação recebe
```

## Exemplo de uso

```ts
// `saver`, `log`, `ids` e `instants` são adaptadores das portas; a composição os escolhe uma vez só
const moveScene = createMoveScene({ saver, log, ids, instants });

const result = await moveScene({
  scene,
  target: sceneDropTarget(column, sceneUnderPointer),
});

result.resolve(
  (confirmed) => show(confirmed),
  (error) => show(error.message),
);
```

Se a etapa de destino não é a atual nem a seguinte, o mesmo código devolve o `InvalidTransition`
(`SFL-REG-STP-001`) sem chamar o servidor. Se o servidor responde 404, devolve o `SceneNotFound`
(`SFL-NEN-SCN-001`), e a interface sabe que precisa recarregar o quadro.

```ts
// `fetcher`, `log` e `ids` são adaptadores das portas; cada coluna pede a sua página
const loadScenes = createLoadScenes({ fetcher, log, ids });

const result = await loadScenes({ step: 2, page, size });

result.resolve(
  ({ scenes, total }) => showColumn(scenes, total),
  (error) => showLoadError(error),
);
```

A consulta traz `page` e `size` já validados (`parsePageNumber` e `parsePageSize`): um tamanho acima
do teto é recusado por quem monta a consulta, e nunca chega à busca.

## Dependências externas

Nenhuma. A camada usa só a linguagem e o `domain`. Não depende de React, do navegador, de `fetch` nem
de qualquer mecanismo de persistência: a rede entra por uma porta, e o adaptador que a implementa vive
na infraestrutura.

## Testes

Vitest, sem dependência nova. Os testes **não** moram aqui: ficam em `tests/application/`, espelhando
estes pacotes (`src/application/scene/moveScene/createMoveScene.ts` é testado por
`tests/application/scene/moveScene/createMoveScene.test.ts`). Cada um é um teste unitário puro. As
portas são trocadas por implementações em memória, em `tests/fakes/`.

### Executar

```bash
pnpm vitest run tests/application tests/architecture
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige que
toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.
Atualize-a a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `createMoveScene` | `createMoveScene.test.ts` (carimba a atualização com o instante da porta e deixa o carimbo de criação, avança para o fim da etapa seguinte, reordena na mesma etapa, devolve a cena como o servidor a confirmou, não altera a recebida; recusa pular e voltar etapa e a posição sem espaço **sem gravar nada**; devolve cada uma das quatro falhas do servidor; cria um `ActionId` por gesto e o entrega à gravação; registra um evento só por gesto, no nível certo, sem alterar o resultado) |
| `sceneMoved` | `sceneMoved.test.ts` (o evento `scene.moved` em `info`, com o gesto, a cena e as duas etapas, e só esses campos) |
| `sceneMoveRejected` | `sceneMoveRejected.test.ts` (o nível de cada uma das sete falhas, o código e a categoria, e sem a mensagem do erro nem o que ele guarda além do código) |
| `createLoadProductions` | `createLoadProductions.test.ts` (devolve as produções na ordem do servidor, a lista vazia como lista e cada falha como veio; entrega ao servidor o `ActionId` e o mesmo sinal; um evento só por busca, no nível certo; com o sinal abortado, só `productions.load_superseded`, e o resultado volta como veio; sem o descarte do evento, três testes da aplicação e da composição caem) |
| `productionsLoaded`, `productionsLoadFailed`, `productionsLoadSuperseded` | os três `*.test.ts` de mesmo nome (o evento com o gesto e a contagem, o nível de cada falha, o `debug` do superado, e nunca nomes nem a mensagem do erro) |
| `LoadProductions`, `LoadLatestProductions`, `LoadProductionsDeps` | `createLoadProductions.test.ts` | são o tipo da função, o tipo com a última busca vencendo e as portas, sem valor em execução |
| `createLoadScenes` | `createLoadScenes.test.ts` (devolve a página e o total como o servidor os entregou, passa a consulta inalterada, trata a coluna vazia como página sem cenas, devolve as falhas como vieram, cria um `ActionId` por busca e o entrega ao servidor, e registra um evento só por busca, sem alterar o resultado) |
| `scenesLoadSuperseded` | `scenesLoadSuperseded.test.ts` (o evento em `debug`, com o gesto e a coluna, e nunca em `error`) |
| `scenesLoaded` | `scenesLoaded.test.ts` (o evento `scenes.loaded` em `info`, com o gesto, a coluna, a contagem e o total, e nunca as cenas) |
| `createLoadSceneTotal` | `createLoadSceneTotal.test.ts` (devolve o total como o servidor o entregou, pede a produção recebida, trata a produção sem cenas como total zero, devolve as falhas como vieram, cria um `ActionId` por contagem, registra um evento só por contagem e leva o sinal ao servidor; com o sinal abortado, só o evento de superado) |
| `sceneTotalLoaded`, `sceneTotalLoadFailed`, `sceneTotalLoadSuperseded` | os três `*.test.ts` de mesmo nome (cada evento no nível certo, com o gesto e a produção, e nunca a mensagem do erro) |
| `serialByKey` | `serialByKey.test.ts` (a segunda tarefa da mesma chave só começa depois da primeira, mesmo lenta; três tarefas na ordem de chegada; o valor devolvido sem mudar; uma tarefa que falha não trava a seguinte e entrega a falha só a quem a chamou; a fila volta a rodar logo quando esvazia; chaves diferentes e instâncias diferentes não esperam umas pelas outras; as promessas são controladas à mão, e sem a fila cinco testes caem) |
| `serializedBySceneId` | `serializedBySceneId.test.ts` (passa o pedido e devolve o desfecho sem mudar, uma escrita por vez para a mesma cena, cenas diferentes em paralelo, e casos de uso diferentes na mesma fila) |
| `SerialRunner` | `serialByKey.test.ts` | é o tipo da função, sem valor em execução |
| `latestOnly` | `latestOnly.test.ts` (o último pedido da chave vence, qualquer que seja a ordem em que as respostas voltam; o sinal do anterior é abortado e o do novo não; um pedido que já terminou não é superado; uma cadeia de três deixa só o último; chaves e instâncias diferentes não se superam; os argumentos chegam depois do sinal; as promessas são controladas à mão, e sem o aborto seis testes caem) |
| `outcomeUnlessAborted` | `outcomeUnlessAborted.test.ts` (o valor completo quando o sinal está intacto, e `superseded` sem o valor quando foi abortado) |
| `Outcome`, `LoadLatestScenes` | `latestOnly.test.ts`, `buildUseCases.test.ts` | são tipos, sem valor em execução |
| `createCreateScene` | `createCreateScene.test.ts` (a cena nasce na primeira etapa, ao fim da coluna, com o id novo e os dois carimbos no mesmo instante; devolve a cena como o servidor a confirmou; numa coluna vazia fica na primeira posição; gera o id da cena e o `ActionId`, nesta ordem, e entrega o gesto à gravação; devolve cada falha do servidor como veio; não grava quando a posição não cabe nem quando o id novo não vale; e registra um evento só, no nível certo, sem o título) |
| `sceneCreated`, `sceneCreateRejected` | os dois `*.test.ts` de mesmo nome (o evento com o gesto, a cena e a etapa, o nível de cada falha, e nunca o título nem a mensagem do erro) |
| `CreateScene`, `CreateSceneCommand`, `CreateSceneDeps`, `CreateSceneError` | `createCreateScene.test.ts` | são o tipo da função, o pedido, as portas e a união das falhas, sem valor em execução |
| `createUpdateScene` | `createUpdateScene.test.ts` (grava a cena com os campos novos e o carimbo da atualização, entrega à porta o que a edição muda, deixa o carimbo de criação, a etapa e a posição, devolve a cena como o servidor a confirmou, e não altera a recebida; a edição vazia não grava, não carimba, não registra e não gasta um `ActionId`; devolve cada falha do servidor como veio; cria um `ActionId` por edição; e registra um evento só, no nível certo, sem os valores) |
| `sceneUpdated`, `sceneUpdateRejected` | os dois `*.test.ts` de mesmo nome (o evento com o gesto, a cena e os nomes dos campos em ordem alfabética, o nível de cada falha, e nunca os valores, a mensagem do erro nem o corpo) |
| `scenesLoadFailed` | `scenesLoadFailed.test.ts` (o nível de cada falha, o código e a categoria, e sem a mensagem do erro) |
| Estrutura da camada | os testes de `tests/architecture`, que leem esta camada como as demais |

Peças sem teste próprio, só de tipos, que o compilador confere e que o caso de uso exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `MoveScene`, `MoveSceneCommand`, `MoveSceneDeps`, `MoveSceneError` | `createMoveScene.test.ts` | são formas de dados e o tipo da função, sem valor em execução |
| `UpdateScene`, `UpdateSceneCommand`, `UpdateSceneDeps` | `createUpdateScene.test.ts` | são o tipo da função, o pedido e as portas, sem valor em execução |
| `LoadScenes`, `LoadScenesDeps` | `createLoadScenes.test.ts` | são o tipo da função e as portas, sem valor em execução |
| `UseCases` | `buildUseCases.test.ts`, em `tests/composition` | é a forma do que a composição monta, sem valor em execução |

Os fakes das portas (`scenePlacementSaverFake`, `sceneSaverFake`, `sceneFetcherFake`, `logRecorderFake`, `instantSourceFake` e `idSourceFake`) ficam em
`tests/fakes/` e guardam o que receberam, para o teste comparar.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #2 | Nasce a camada, com o caso de uso `moveScene`: mover uma cena para outra etapa e reordená-la na coluna são a mesma operação, e ela grava pela porta `ScenePlacementSaver`, do domínio. |
| #3 | O `moveScene` passa a receber também as portas `LogRecorder` e `IdSource`: cria um `ActionId` por gesto, entrega-o à gravação e registra o resultado quando ele é conhecido, com os eventos `scene.moved` e `scene.move_rejected`. |
| #6 | Acrescenta `UseCases`, o tipo dos casos de uso já montados (por ora só `moveScene`), que a apresentação receberá pronto e que a composição constrói. |
| #8 | Acrescenta o caso de uso `loadScenes`: busca uma página de cenas de uma coluna pela porta `SceneFetcher`, devolve a página com o total da coluna e registra um evento por busca (`scenes.loaded` e `scenes.load_failed`). Ainda não está em `UseCases`. |
| #9 | `UseCases` passa a ter o `loadScenes`, ao lado do `moveScene`: a composição o monta com o `httpSceneFetcher`. |
| #10 | O `moveScene` passa a receber também a porta `InstantSource`: mover é uma atualização, e a cena gravada leva o instante em `updatedAt`. |
| #12 | Acrescenta o caso de uso `updateScene`: edita título, descrição, episódio e local pela porta `SceneSaver`, carimba o `updatedAt` e registra um evento por edição (`scene.updated` e `scene.update_rejected`). Ainda não está em `UseCases`. |
| #13 | O `updateScene` entra em `UseCases`, e a composição o monta com o `httpSceneSaver`. |
| #14 | Acrescenta `async`: `serialByKey` (a fila por chave), `serializedBySceneId` e `SerialRunner`, para as escritas de uma cena rodarem uma por vez. |
| #15 | Acrescenta `latestOnly`, `Outcome` e `outcomeUnlessAborted`, e o tipo `LoadLatestScenes`: `UseCases.loadScenes` passa a devolver um `Outcome`, porque o último pedido de cada coluna vence. |
| #16 | O `loadScenes` recebe o `signal` de cancelamento e o entrega à porta `SceneFetcher`; com o sinal já abortado, registra `scenes.load_superseded` (`debug`, em `scenesLoadSuperseded`) em vez de `scenes.loaded` ou `scenes.load_failed`. |
| #18 | Acrescenta o caso de uso `createScene`: cria a cena na primeira etapa, ao fim da coluna, com o id novo e os dois carimbos, grava pela porta `SceneCreator` e registra `scene.created` ou `scene.create_rejected`. Ainda não está em `UseCases`. |
| #19 | O `createScene` entra em `UseCases`, e a composição o monta com o `httpSceneCreator`. |
| #22 | Acrescenta o caso de uso `loadProductions`: busca as produções pela porta `ProductionFetcher` e registra `productions.loaded`, `productions.load_failed` ou `productions.load_superseded`. `UseCases.loadProductions` devolve um `Outcome`, porque a última busca vence. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/application/
```
