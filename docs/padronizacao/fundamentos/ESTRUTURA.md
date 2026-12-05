[← Índice](../../PADRONIZACAO_INDEX.md) · [← DOCUMENTACAO.md](../codigo/DOCUMENTACAO.md)

# Organização Estrutural — TypeScript / React

> **Escopo**: a regra de dependência, os princípios de organização de arquivo
> e a tabela "cada tipo em seu lugar" para o código **TypeScript e React**
> deste projeto. A unidade de separação é a **pasta de camada dentro de uma
> única aplicação**, a regra é imposta por **teste de arquitetura**, e os
> exemplos usam o domínio do **Studio Flow** (cenas que avançam por etapas num
> kanban). Ver [Decisões de Estrutura](#decisões-de-estrutura).
>
> **Nota sobre exemplos**: os trechos de código e as árvores de diretório
> abaixo são **ilustrativos** — a regra normativa é o texto conceitual, não os
> nomes exatos de arquivo exibidos. Além disso, o documento foi escrito quando o
> código ainda era o **código inicial do desafio** (páginas, componentes e
> reducers agrupados por tipo técnico): as árvores descrevem a **estrutura
> pretendida** e são ajustadas ao que se constrói. Ver
> [Este Documento É Vivo](#este-documento-é-vivo).

---

## Sobre Este Documento

Define a **organização de pastas por camada**, a **regra de dependência** entre
camadas e os **princípios de organização de arquivo** do projeto. Nenhuma pasta
aqui é "a forma como aconteceu" — cada uma existe para impor, de forma
verificável, a direção de dependência, e para que várias pessoas trabalhem ao
mesmo tempo sem disputar o mesmo arquivo.

**Quando consultar:**

- Ao criar um arquivo novo e não saber em qual pasta ele deveria morar
- Ao revisar um PR que adiciona um `import` novo entre camadas
- Ao propor mover uma peça de um lugar para outro
- Ao criar uma pasta nova
- Ao decidir onde um fake ou uma fábrica de teste deve viver
- Ao mudar a árvore de pastas do repositório — para saber onde registrar a mudança

---

## Este Documento É Vivo

**Estado do repositório ao tempo desta escrita:** uma aplicação React com uma
única página (`pages/Studio`), componentes, hooks, reducers e contexto em pastas
**por tipo técnico** (`components/`, `hooks/`, `reducers/`, `contexts/`,
`utils/`) e a pasta `docs/`. Tudo que segue é desenho de uma estrutura que a
refatoração ainda vai criar.

| | Documento de um projeto já refatorado | Este documento, hoje |
|---|---|---|
| Árvore de pastas | espelho — registrada a partir do que existe | desenho — o código ainda vai alcançá-la |
| Exemplos de arquivo | fiéis ao repositório (evoluíram com ele) | candidatos — podem mudar quando o domínio real for escrito |
| Quando muda | no mesmo PR que muda a estrutura real | a cada PR que ajusta o desenho — e, depois, no mesmo PR que muda a estrutura real |

O mesmo critério que torna os READMEs de cada camada documentos vivos (ver
[`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#o-readme-evolui-com-o-projeto--regra-vinculante))
vale aqui, em dois tempos:

1. **Antes da refatoração (agora):** a árvore é **contrato**. Quem vai escrever
   código está obrigado a alcançá-la; quem quer desviar dela justifica no PR —
   e, se for escolha arquitetural, a mudança entra em
   [`DECISOES.md`](DECISOES.md), nunca acontece por deriva silenciosa.
2. **Depois do PR que cria a estrutura:** a árvore passa a ser **espelho**.
   Mudou a estrutura real, este documento mudou no mesmo PR.

**Regras vinculantes deste documento:**

- **Nasce junto.** O PR que cria o primeiro arquivo de uma camada atualiza a
  árvore deste documento no mesmo PR — mesmo ciclo do README que nasce com a
  camada.
- **Exemplo que contradiz código é bug de documentação** — tem a prioridade de
  correção de um bug, não a de "melhoria de docs".
- **Sem histórico narrativo.** O que mudou, e por quê, fica no commit/PR; o que
  *é* fica aqui. Este documento é regerado para descrever o estado atual — ele
  não acumula narrativa de evolução.
- **Vinculante mesmo antes do código:** a regra de dependência entre camadas, a
  camada de cada tipo (tabela [Cada Tipo em Seu Lugar](#11-cada-tipo-em-seu-lugar)),
  um export por arquivo, testes espelhando produção, raiz de composição única.
- **Ilustrativo até o primeiro PR que nascer:** nomes de entidades e de casos de
  uso, subpastas dentro de cada camada e a forma exata dos identificadores nos
  exemplos.
- **Divergência entre desenho e código se resolve na hora:** ou o código volta
  para o desenho, ou o desenho muda com motivo registrado — nunca "o documento
  já estava velho".

### Mapa temporário: do código inicial para a estrutura-alvo

> **Esta tabela é descartável.** Ela existe só para guiar a migração e **é
> removida** quando o último arquivo antigo sair da árvore (regra "sem histórico
> narrativo").

| Hoje | Destino |
|---|---|
| `reducers/scenes.ts` | regras e estado em `domain/board` e `domain/scene`; o despacho do reducer em `presentation/board/state` |
| `pages/Studio/index.tsx` | `presentation/board/*` (quadro, colunas, arrastar) e `application/scene/*` (carregar, mover) |
| `components/column` | `presentation/board/BoardColumn.tsx` — sem estado interno de "desabilitado" |
| `components/scene` | `presentation/scene/card` — um cartão, **sem** modal embutido |
| `components/modal` | `presentation/scene/detail/*` e `application/scene/updateScene` |
| `contexts/production.tsx`, `hooks/useProduction.ts` | `domain/production`, `application/production`, `presentation/production` |
| `components/button`, `input`, `card`, `title` | `presentation/ui/*` |
| `components/header`, `layout`, `sidebar` | `presentation/layout/*` |
| `routes/index.tsx` | `presentation/app/appRoutes.tsx` |
| `utils/cn.ts` | `presentation/ui/cn.ts` |
| `styles/*` | `presentation/styles/*` |

---

## Visão Geral da Solução

O projeto organiza o código em **cinco camadas**, cada uma numa pasta de
primeiro nível de `src/`, dentro de **uma única aplicação**. Como o compilador
não impede uma pasta de importar outra (ao contrário de pacotes separados, onde
a dependência ausente não resolve), a separação é imposta por **revisão + teste
de arquitetura** — ver
[A Regra é Verificável, Não de Boa Vontade](#a-regra-é-verificável-não-de-boa-vontade).

O alias de importação é `@/`, apontando para `src/` (ver
[Princípio 3](#3-imports-absolutos-pelo-alias)).

### Camadas da Solução

| Pasta | Camada | Pode importar |
|---|---|---|
| `src/domain` | Domínio | **nada**: só o que a linguagem oferece. Sem React, sem `fetch`, sem `Date`, sem `console` |
| `src/application` | Aplicação | `domain` |
| `src/infrastructure` | Infraestrutura | `domain`, `application`; APIs do navegador (`fetch`, `Date`, `console`, `localStorage`, `performance`); **sem React** |
| `src/presentation` | Apresentação | `domain`, `application`; React, `@dnd-kit`, `@headlessui/react`, `lucide-react`, `react-router-dom` e os pacotes de estilo; **nunca `infrastructure`** |
| `src/composition` | Raiz de composição | `domain`, `application`, `infrastructure`, `presentation` — **o único lugar que importa `infrastructure`** |
| `src/main.tsx` | Inicialização | só `composition` |
| `tests/…` | Testes | todas as camadas acima |

A `presentation` não chama a API: ela recebe os **casos de uso já montados**
(funções) por contexto, e o contexto é preenchido pela `composition`. É assim
que a interface fica sem conhecer o `fetch`, e o teste fica sem precisar de
servidor.

---

## Estrutura Pretendida por Camada

Árvore **pretendida** da refatoração. Cada comentário indica a razão de existir
da pasta, não um conteúdo já escrito. Quando o código real nascer, o PR
substitui este desenho; qualquer diferença se resolve pelas regras de
[Este Documento É Vivo](#este-documento-é-vivo). **Cada arquivo exporta
exatamente uma peça com o mesmo nome do arquivo** (ver
[Princípio 1](#1-um-export-por-arquivo)).

### `src/domain`

```text
domain/                                    # TypeScript puro: sem React, sem DOM, sem fetch, sem Date, sem console
├── README.md                              # nasce com a camada — ver codigo/DOCUMENTACAO.md
├── value/
│   ├── Brand.ts                           # tipo de marca (a única declaração não exportada permitida: o símbolo `unique`)
│   └── makeBrand.ts                       # o ÚNICO ponto de asserção que cria um valor de domínio — codigo/VALORES.md §2
├── result/                                # Result<T, E> — codigo/CONDICIONAIS.md §4
│   ├── Result.ts                          # contrato: uma única operação-base, `resolve`
│   ├── success.ts
│   ├── failure.ts
│   ├── mapResult.ts
│   ├── chainResult.ts
│   ├── collectResults.ts                  # uma lista de resultados vira um resultado: os valores, ou o primeiro erro
│   └── fromAbsence.ts                     # o ponto único em que `undefined` é inspecionado
├── validation/                            # a leitura de um formulário, sem parar no primeiro erro — qualidade/VALIDACAO.md
│   ├── bothValid.ts                       # junta duas validações: os erros das duas se somam
│   ├── FieldErrors.ts                     # as mensagens de cada campo, pelo nome do campo
│   ├── mergeFieldErrors.ts                # junta dois conjuntos de erros de campo, na ordem em que chegam
│   ├── NoField.ts                         # o resultado de um campo que não veio: nenhuma chave
│   └── readOptionalField.ts               # lê um campo que pode não ter vindo; ausente não é lido nem recusado
├── match/
│   ├── Handlers.ts                        # uma entrada obrigatória por `kind` da união
│   └── matchKind.ts                       # despacho exaustivo — codigo/CONDICIONAIS.md §3
├── rule/                                  # Specification/Policy — codigo/CONDICIONAIS.md §5
│   ├── Rule.ts
│   ├── allOf.ts
│   ├── anyOf.ts
│   └── requireThat.ts                     # o ponto único de guard para "regra atendida ou erro tipado"
├── pipeline/
│   ├── PipelineStep.ts
│   └── runPipeline.ts
├── remote/                                # o estado de um carregamento: união fechada, nunca três booleanos
│   ├── RemoteData.ts
│   ├── RemoteIdle.ts                      # uma variante por arquivo (idem RemoteLoading, RemoteFailure, RemoteSuccess)
│   └── …
├── time/
│   ├── Instant.ts                         # texto ISO-8601 em UTC — codigo/VALORES.md §1
│   ├── calendarDate/                      # só as regras do dia do calendário, que o `Instant` usa: não há tipo de data civil
│   │   └── rule/                          # hasCalendarFormat, isExistingCalendarDay, isLeapYear, divisibleBy…
│   ├── instant/
│   │   ├── Instant.ts                     # "AAAA-MM-DDTHH:mm:ss.sssZ" (UTC) num tipo de marca
│   │   ├── parseInstant.ts                # o único ponto de criação
│   │   └── rule/                          # hasInstantFormat, hasExistingInstantDay, hasHourInRange, hasMinuteInRange, hasSecondInRange, isInstant
│   └── ports/
│       ├── InstantSource.ts               # now(): Instant
│       ├── TodaySource.ts                 # o dia de hoje — só nasce com quem a use (hoje ninguém: a data de gravação saiu)
│       └── Clock.ts                       # só compõe as duas operações — idem
├── step/                                  # as etapas do fluxo
│   ├── StepId.ts                          # o id da etapa: número, único dentro da produção
│   ├── Step.ts                            # { id, label, description }: uma etapa da produção
│   ├── Steps.ts                           # a lista não vazia de etapas; a ordem da lista é a ordem do fluxo
│   ├── asSteps.ts                         # lista qualquer → zero ou um `Steps` (vazia não é fluxo)
│   ├── firstStepOf.ts                     # o id da primeira etapa: onde toda cena nova nasce
│   ├── nextStepsOf.ts                     # (steps, id) → zero ou um id: a etapa seguinte; a última devolve vazio
│   ├── canMove.ts                         # "só avança uma etapa" — a regra mora num lugar só, e lê a lista
│   ├── parseStepId.ts                     # (steps, valor): o id tem de ser de uma etapa da lista
│   ├── parseStepNumber.ts                 # só o formato (inteiro ≥ 1), sem saber de que produção é
│   └── rule/                              # isStepNumber, hasUniqueStepIds
├── scene/
│   ├── Scene.ts                           # a cena, imutável
│   ├── placeScene.ts                      # a única forma de mudar a etapa ou a posição de uma cena
│   ├── id/                                # SceneId, sceneId, InvalidSceneId
│   ├── title/                             # SceneTitle, SCENE_TITLE_MAX_LENGTH, parseSceneTitle, rule/isSceneTitle
│   ├── description/                       # SceneDescription (várias linhas, opcional), parseSceneDescription
│   ├── episode/                           # EpisodeNumber, parseEpisodeNumber: texto da API → inteiro positivo
│   ├── edit/                              # SceneChanges (só os campos editados), editScene, hasChanges, changedFieldNames, SceneChangesInput e readSceneChanges (o ponto único de leitura do formulário de edição)
│   ├── stamp/                             # Stamp (Null Object), recordedStamp, unrecordedStamp, parseStamp: `createdAt` e `updatedAt`, do sistema
│   ├── page/                              # ScenePageQuery (coluna, página, tamanho) e ScenePage (cenas e total da coluna), pageQueryOf
│   ├── location/                          # RecordLocation (uma linha, opcional: o vazio vale), parseRecordLocation
│   ├── position/                          # Position (chave de ordem ≥ 0, com espaçamento), parsePosition
│   ├── draft/
│   │   ├── NewScene.ts                    # a cena ainda não gravada: só o que a pessoa escreve
│   │   ├── NewSceneInput.ts               # o que o formulário de criação entrega: um texto por campo
│   │   ├── readNewScene.ts                # o ponto único de leitura do formulário de criação: todos os erros de uma vez
│   │   └── sceneFromDraft.ts              # a única forma de criar: id, posição, primeira etapa e os dois carimbos
│   └── rule/                              # isImmediateNextStep, isNotFinished, canMoveScene, MoveRequest
├── board/
│   ├── Board.ts                           # uma coluna por etapa da produção: Record<StepId, Column>
│   ├── emptyBoardOf.ts, columnOf.ts       # o quadro vazio das etapas; a coluna de uma etapa (vazia se o quadro não a tem)
│   ├── mapColumns.ts                      # o único lugar que monta um quadro de outro
│   ├── replaceColumn.ts, findScene.ts, removeScene.ts, insertScene.ts, moveSceneTo.ts, addScenes.ts
│   ├── groupScenesByStep.ts               # uma passada, não uma por coluna — qualidade/PERFORMANCE.md
│   ├── scenesOfStep.ts
│   ├── state/                             # confirmado + pendentes — runtime/ASSINCRONIA.md §5
│   │   ├── BoardState.ts                  # `confirmed` (o que o servidor confirmou) + `pending` (o que ainda não foi)
│   │   ├── PendingMove.ts, OperationId.ts, newOperationId.ts
│   │   ├── emptyBoardStateOf.ts, displayedBoard.ts, isPendingScene.ts
│   │   └── moveStarted.ts, moveConfirmed.ts, moveFailed.ts, columnLoaded.ts, scenesLoaded.ts   # uma função por ação
│   └── placement/                         # soltar uma cena: sobre a coluna ou sobre outra cena
│       ├── DropTarget.ts                  # interface — cada alvo sabe calcular onde a cena fica
│       ├── columnDropTarget.ts
│       ├── sceneDropTarget.ts
│       ├── Placement.ts
│       ├── placeInSlot.ts                 # o lugar da cena num encaixe da coluna (o vão entre duas vizinhas)
│       ├── endOfColumn.ts                 # a posição do fim da coluna, para a cena que nasce
│       └── slotNextTo.ts                  # o encaixe de uma cena solta sobre outra
├── page/                                  # a paginação: PageNumber, PageSize, TotalCount, MAX_PAGE_SIZE, DEFAULT_PAGE_SIZE, os `parse*` e `hasMorePages`
├── number/
│   └── rule/                              # isNonNegativeSafeInteger
├── text/
│   └── rule/                              # regras de texto que os campos compartilham: hasNoControlCharacters, hasNoControlExceptNewline, isAtMostLength
├── production/
│   ├── Production.ts                      # id, nome, descrição e as etapas (`Steps`): só se lê do servidor
│   ├── id/                                # ProductionId, parseProductionId
│   └── selection/                         # Selection (none | selected) — a ausência da seleção é um estado
├── errors/                                # hierarquia por categoria de falha — ver qualidade/ERROS.md
│   ├── DomainError.ts                     # união base
│   ├── ErrorCategory.ts                   # categoria → comportamento da interface (dado no tipo)
│   ├── notFound/                          # SceneNotFound, ProductionNotFound
│   ├── ruleViolation/                     # InvalidTransition, SceneAlreadyFinished, RejectedByServer
│   ├── conflict/                          # Conflict (versão divergente)
│   ├── validation/                        # ValidationError, InvalidSceneTitle, InvalidEpisodeNumber… (carregam `fieldErrors`) e ValidationFailed, que junta os de todos os campos
│   └── integration/                       # NetworkFailure, UnexpectedStatus, MalformedResponse
├── action/
│   ├── ActionId.ts                        # o identificador de um gesto da pessoa — runtime/OBSERVABILIDADE.md
│   └── newActionId.ts                     # a única forma de criar um, a partir da porta IdSource
├── log/                                   # o vocabulário de log: sem `console` e sem biblioteca — runtime/OBSERVABILIDADE.md
│   ├── LogRecorder.ts                     # a ÚNICA operação que um adaptador ou um fake implementa: record(level, event, fields)
│   ├── LogLevel.ts                        # debug | info | warn | error | critical (só a última rede emite `critical`)
│   ├── errorFieldsOf.ts                   # o que foi lançado → os campos de log (nome, mensagem e pilha de um `Error`)
│   ├── LogField.ts
│   ├── logFieldOf.ts                      # o campo nomeado; o sufixo evita colidir com LogField.ts em macOS e Windows
│   ├── logAt.ts                           # registra no nível dado; uma função por nível só nasce com quem a use
│   ├── logLevelOf.ts                      # a categoria do erro → o nível, como tabela
│   ├── logLevelRank.ts                    # a gravidade de cada nível como número, para um destino cortar a partir de um mínimo
│   ├── isAtLeastLevel.ts                  # o nível é tão grave quanto o mínimo, ou mais
│   └── …
└── ports/                                 # contratos — pasta única enquanto forem poucas
    ├── SceneFetcher.ts                    # papel: buscar as cenas
    ├── SceneCounter.ts                    # papel: contar as cenas de uma produção
    ├── SceneSaver.ts                      # papel: gravar a edição de uma cena
    ├── SceneCreator.ts                    # papel: criar uma cena
    ├── ScenePlacementSaver.ts             # papel: gravar a etapa e a posição (mover e reordenar são a mesma escrita)
    ├── SceneGatewayError.ts               # as falhas que uma operação sobre cenas no servidor devolve
    ├── SceneGateway.ts                    # só compõe os papéis acima
    ├── ProductionFetcher.ts               # buscar as produções, com o sinal de cancelamento
    ├── ProductionGatewayError.ts          # as falhas de integração de uma leitura de produções
    ├── ProductionGateway.ts
    ├── IdSource.ts                        # gerar identificadores (correlação, ids de cena criada na interface)
    └── DiagnosticsSource.ts               # as últimas linhas do buffer, para o diagnóstico exportável
```

### `src/application`

```text
application/                               # depende só de `domain`
├── README.md
├── UseCases.ts                            # o tipo do conjunto de casos de uso que a apresentação consome
├── async/                                 # peças de ordem: runtime/ASSINCRONIA.md
│   ├── Outcome.ts                         # completed | superseded
│   ├── latestOnly.ts                      # o último pedido da chave vence; o estado mutável fica confinado na fábrica
│   ├── outcomeUnlessAborted.ts            # o desfecho de um pedido que acabou de esperar: completed ou superseded
│   ├── SerialRunner.ts                    # o tipo de quem roda tarefas em fila por chave
│   ├── serialByKey.ts                     # a fábrica da fila: uma escrita por vez para a mesma chave (a cena)
│   └── serializedBySceneId.ts             # um caso de uso de escrita na fila, com o id da cena como chave
├── scene/                                 # uma pasta por operação: tudo de um caso de uso junto
│   ├── loadScenes/
│   │   ├── LoadLatestScenes.ts            # o tipo do `loadScenes` em que o último pedido da coluna vence
│   │   ├── LoadScenes.ts                  # o tipo da função do caso de uso
│   │   ├── LoadScenesDeps.ts              # as portas de que ele precisa
│   │   ├── createLoadScenes.ts            # a fábrica: recebe as portas, devolve a função pronta
│   │   ├── scenesLoaded.ts                # o evento de log `scenes.loaded`
│   │   ├── scenesLoadFailed.ts
│   │   └── scenesLoadSuperseded.ts        # o evento de log `scenes.load_superseded`, em `debug`
│   ├── loadSceneTotal/                    # conta as cenas de uma produção: `LoadLatestSceneTotal` (o último pedido da produção vence), `createLoadSceneTotal` e os eventos `scenes.total_*`
│   ├── moveScene/                         # mover para outra etapa e reordenar na coluna: a mesma operação
│   │   ├── MoveScene.ts
│   │   ├── MoveSceneDeps.ts
│   │   ├── MoveSceneCommand.ts            # a cena e a etapa de destino pedidas
│   │   ├── MoveSceneError.ts              # a união das falhas possíveis
│   │   ├── moveSceneSteps.ts              # os passos do pipeline, na ordem
│   │   ├── createMoveScene.ts
│   │   ├── sceneMoved.ts                  # evento `scene.moved`
│   │   └── sceneMoveRejected.ts           # evento `scene.move_rejected`
│   ├── updateScene/                       # editar título, descrição, episódio e local; carimba o `updatedAt`
│   └── createScene/                       # criar uma cena na primeira etapa, ao fim da coluna; carimba `createdAt` e `updatedAt`
└── production/
    └── loadProductions/                   # LoadProductions, LoadLatestProductions (a última busca vence), createLoadProductions e os três eventos
```

### `src/infrastructure`

```text
infrastructure/                            # implementa as portas de `domain`; conhece o navegador e o `fetch`
├── README.md
├── http/
│   ├── contract/                          # o que os adaptadores veem do cliente
│   │   ├── HttpClient.ts                  # o contrato do cliente interno: NUNCA lança, nem em rede, nem em 4xx/5xx
│   │   ├── HttpRequest.ts                 # verbo, rota, consulta, corpo, o gesto e o que um 404 significa
│   │   ├── HttpSuccess.ts                 # o corpo como `unknown` e a leitura de um cabeçalho (o total de uma lista)
│   │   ├── HttpFailure.ts, HttpClientConfig.ts, Fetcher.ts
│   └── pipeline/                          # os 7 passos de qualidade/API.md §4, uma pasta por etapa
│       ├── createHttpClient.ts            # só a ordem: mede, monta, envia e escolhe o ramo
│       ├── onResponse.ts, onNoResponse.ts # os dois ramos; Exchange.ts e HttpOutcome.ts são os tipos deles
│       ├── request/                       # passos 1 a 3: buildUrl, requestHeaders, requestInit, requestSignal
│       ├── transport/                     # passo 4: send, toTransportFailure, isTimeout, isCancellation
│       ├── response/                      # passos 5 e 6: classify, failureByStatus, failureFor, readBody
│       └── completion/                    # passo 7: httpRequestCompleted, httpRequestFailed, observeBody, elapsedSince
├── json/                                  # leitores de campo do JSON, que servem a qualquer adaptador
│   └── isRecord.ts, recordFrom.ts, textFrom.ts, numberFrom.ts
├── scene/
│   ├── httpSceneFetcher.ts                # um adaptador por papel da porta
│   ├── httpSceneSaver.ts                  # PATCH dos campos editados, em texto, em /scenes/:id
│   ├── httpSceneCreator.ts                # POST da cena inteira, em texto, em /scenes
│   ├── httpScenePlacementSaver.ts         # PATCH de step e position em /scenes/:id
│   ├── httpSceneGateway.ts                # só compõe os adaptadores acima
│   ├── sceneFromJson.ts                   # unknown → Scene validada (a borda de entrada)
│   ├── scenesFromJson.ts, scenePageFrom.ts, totalCountFrom.ts   # a lista de cenas e o total do cabeçalho `X-Total-Count`
│   ├── scenePageQueryToParams.ts          # a consulta de uma página, sempre na mesma ordem
│   ├── sceneStampsFrom.ts, stampFrom.ts   # os carimbos `createdAt` e `updatedAt`: ausente é a cena nunca carimbada
│   ├── sceneBoardFrom.ts, sceneDetailsFrom.ts         # o que o quadro precisa e o que a pessoa vê e edita
│   ├── sceneIdFrom.ts, stepFrom.ts, positionFrom.ts   # cada campo do JSON → o tipo do domínio
│   ├── titleFrom.ts, descriptionFrom.ts, episodeFrom.ts, recordLocationFrom.ts
│   ├── httpSceneCounter.ts, sceneTotalQueryToParams.ts, sceneTotalFrom.ts   # a contagem das cenas de uma produção: o adaptador, os parâmetros do pedido e o total lido do cabeçalho
│   ├── scenePlacementToJson.ts            # Scene → corpo do PATCH de lugar (a borda de saída)
│   └── ScenePlacementPayload.ts
├── production/                            # httpProductionFetcher, productionFromJson (lê também as etapas), productionsFromJson, productionIdFrom, productionNameFrom, httpProductionGateway
├── step/                                  # stepFromJson, stepsFromJson: uma etapa e a lista (não vazia, ids únicos)
├── log/                                   # uma subpasta por motivo de mudança — runtime/OBSERVABILIDADE.md
│   ├── contract/
│   │   └── LogSink.ts                     # para onde o log vai (interno a esta camada): write(level, line)
│   ├── mask/                              # o que nunca pode sair
│   │   ├── sensitiveFieldNames.ts         # a lista fechada de nomes, e isSensitiveName a consulta, sem diferenciar caixa nem - e _
│   │   ├── maskSecretPatterns.ts          # rede de segurança por padrão: Bearer, JWT, ?token= — só formas lineares (sem ReDoS)
│   │   └── knownSecretPatterns.ts, SecretPattern.ts, MASKED_VALUE.ts
│   ├── line/                              # o texto de uma linha
│   │   ├── formatLogLine.ts               # `instante NÍVEL [actionId] evento chave=valor… sessionId=…`
│   │   ├── singleLine.ts                  # quebra de linha e controle viram `_` (injeção de log)
│   │   ├── maskedValueOf.ts               # o valor de um campo como vai à linha: mascarado e numa linha só
│   │   └── valueTextOf.ts                 # só valor simples vira texto; objeto, lista e função são retidos ([omitted])
│   ├── sink/                              # os destinos
│   │   ├── consoleLogSink.ts              # escreve no console, do nível mínimo para cima
│   │   ├── consoleWriters.ts              # ÚNICO arquivo do projeto que usa `console`
│   │   └── memoryBufferSink.ts            # buffer circular das últimas linhas
│   ├── recorder/
│   │   ├── sinkLogRecorder.ts             # implementa LogRecorder: acrescenta instante e sessionId, mascara e entrega a TODOS os sinks
│   │   └── deliver.ts                     # um destino que falha não derruba o gesto nem os outros
│   └── diagnostics/
│       └── exportDiagnostics.ts           # o arquivo do "Baixar diagnóstico": cabeçalho + linhas já mascaradas
├── time/
│   ├── instantOrThrow.ts                  # marca o texto do relógio como `Instant`
│   └── systemInstantSource.ts             # ÚNICO uso de `Date` do projeto — codigo/VALORES.md §6; um `Clock` com o "hoje" só nasce com quem o use
├── id/
│   └── randomIdSource.ts                  # `crypto.getRandomValues` (o `randomUUID` só existe em contexto seguro)
└── browser/
    ├── GlobalErrorTarget.ts               # o que a captura pede à janela: ouvir `error` e `unhandledrejection`
    └── captureGlobalErrors.ts             # `error` e `unhandledrejection` → evento `app.uncaught_error` / `app.unhandled_rejection`, nível `error`
```

> **Aqui não há "público" e "privado" por arquivo**: toda peça é exportada, porque
> cada uma tem teste. A barreira é outra e é um teste: **nada fora de
> `infrastructure` importa seus arquivos, exceto `composition`**. O que sai da
> camada para o resto do sistema são as portas de `domain`, nunca um tipo de
> `infrastructure`.

### `src/presentation`

```text
presentation/                              # React, estilos e eventos do navegador; decide COMO mostrar, nunca O QUE é permitido
├── README.md
├── app/
│   ├── App.tsx                            # o componente raiz da interface: o roteador do navegador e as rotas
│   ├── AppRoutes.tsx                      # as rotas: a moldura, e dentro dela a lista de produções na raiz, o quadro em `/producoes/:id` e a página de "não encontrada"
│   ├── ProductionsPage.tsx                # a lista de produções, com o `<h1>`
│   ├── ProductionPage.tsx, ProductionBoard.tsx   # o quadro de uma produção: o identificador do endereço, o `<h1>` com o nome dela e o caminho de volta
│   ├── NotFoundPage.tsx                   # o endereço que não leva a lugar nenhum (e o identificador de produção recusado)
│   ├── AppErrorBoundary.tsx               # ÚNICA classe do projeto: a última rede da renderização (+ Props, State)
│   ├── RecoveryScreen.tsx, reloadPage.ts  # a tela que ocupa o lugar de uma árvore quebrada, e o botão de recarregar
│   ├── StartupFailure.tsx                 # a tela de quando o ambiente não serve e a aplicação nem sobe
│   └── appCopy.ts                         # os textos da raiz
├── layout/                                # Layout, Header, Sidebar, sidebarLinkClass, mainNavigation, NavigationItem, layoutCopy
├── ui/                                    # primitivos de interface, sem regra de negócio
│   ├── cn.ts                              # une classes de estilo
│   ├── button/                            # Button.tsx, ButtonProps.ts, buttonVariants.ts
│   ├── input/                             # Input.tsx, InputProps.ts
│   ├── card/                              # Card.tsx, CardProps.ts
│   ├── field/                             # Field.tsx: liga rótulo, controle e erros por identificadores
│   ├── select/, textarea/                 # a lista de escolha e o campo de várias linhas nativos
│   └── dialog/                            # Dialog.tsx, DialogProps.ts, dialogCopy.ts: o diálogo (Headless UI) sem conteúdo do projeto
├── common/                                # peças de tela reaproveitadas por mais de um conceito
│   ├── ErrorMessages.tsx                  # lista de zero ou um alerta — codigo/CONDICIONAIS.md (JSX)
│   ├── ErrorMessagesProps.ts
│   └── … (BoardSkeleton, Spinner, NoErrorMessage)
├── context/
│   ├── UseCasesContext.ts                 # o contexto dos casos de uso
│   ├── UseCasesProvider.tsx               # recebe os casos de uso já montados — NÃO os constrói
│   ├── UseCasesProviderProps.ts
│   ├── failWithoutUseCases.ts             # falha com a mensagem que diz o que falta, sem provedor
│   └── useUseCases.ts
├── board/                                 # o quadro (kanban)
│   ├── Board.tsx
│   ├── BoardProps.ts
│   ├── BoardScreen.tsx                    # liga o hook ao quadro
│   ├── BoardColumn.tsx                    # a coluna: sem estado próprio; "desabilitada" vem da regra do domínio
│   ├── BoardColumnProps.ts
│   ├── boardCopy.ts                       # os textos do quadro
│   ├── ColumnView.ts                      # uma coluna como a tela a mostra
│   ├── columnsOf.ts, totalsOf.ts          # o estado da tela → colunas; o total, zero ou um número
│   ├── ColumnSkeleton.tsx, ColumnFailure.tsx, ColumnScenes.tsx, MoreFooter.tsx   # cada estado do carregamento tem a sua peça
│   ├── loadColumnPage.ts                  # pede uma página e conta ao quadro o que aconteceu
│   ├── useBoard.ts                        # junta carregar + estado + mover
│   ├── UseBoardResult.ts
│   ├── state/                             # o estado da tela: o do quadro é de `domain/board/state`, o carregamento é daqui
│   │   ├── BoardAction.ts                 # união por `kind`
│   │   ├── BoardViewState.ts, ColumnLoad.ts, MoreScenes.ts   # o quadro + o carregamento de cada coluna (idle | loading | failure | ready)
│   │   ├── firstPage*.ts, nextPage*.ts    # uma função por ação, e as ações de cada página (`PageActions`)
│   │   ├── boardTransitions.ts            # a tabela: uma função por ação
│   │   └── boardReducer.ts                # só despacha por tabela; cada ação é uma função
│   ├── BoardDnd.tsx                       # os sensores, os anúncios em português e a sobreposição
│   ├── DraggableSceneCard.tsx, ColumnDropZone.tsx   # a alça de arrastar e os alvos de soltura
│   ├── dropScene.ts, runMove.ts           # soltar: o movimento, mostrado na hora e gravado
│   └── dnd/
│       ├── DRAG_DISTANCE_PX.ts, mouseSensorOptions.ts   # o mouse começa a arrastar depois de andar, sem espera
│       ├── DRAG_ACTIVATION_DELAY_MS.ts, DRAG_TOLERANCE_PX.ts, touchSensorOptions.ts   # o toque espera, para a rolagem não pegar a cena
│       ├── toDropTarget.ts                # o que o `dnd-kit` devolve → DropTarget do domínio
│       ├── moveIntentOf.ts                # o que soltar quer dizer: o movimento, ou NoMove
│       └── announcementsFor.ts, dragCopy.ts   # os anúncios e os textos do arrastar, em português
├── scene/
│   ├── card/                              # SceneCard.tsx, SceneCardProps.ts
│   ├── dialog/                            # o diálogo da cena: UM por tela, derivado da seleção (`SceneSelection`) e do quadro
│   │   └── useSceneDialog.ts, SceneDialog.tsx, sceneDialogViewOf.ts, submitOf.ts, feedbackOf.ts   # o hook, o diálogo e o que cada passo decide
│   ├── form/                              # o formulário da cena, para criar e editar: SceneForm.tsx, os valores (texto), as etapas oferecidas e o foco no primeiro campo inválido
│   └── save/                              # os envios: saveNewScene, saveSceneEdit (edita e depois move), e o desfecho de cada um
├── production/                            # a lista de produções
│   ├── useProductions.ts, ProductionsView.ts   # carrega as produções; a tela as vê como loading | failure | ready
│   ├── ProductionList.tsx, ProductionCard.tsx  # a lista (a peça do estado) e o cartão de uma produção, que é o link para o quadro
│   ├── useSceneTotal.ts, SceneTotalView.ts, sceneTotalViewOf.ts, sceneTotalLabelOf.ts   # o total de cenas do cartão: contando, indisponível ou "N cenas"
│   └── productionOfId.ts, productionListOf.ts, productionPathOf.ts   # a produção de um id (zero ou uma), a lista oferecida e o caminho do quadro
├── format/                                # formatInstant — apresentação, sem `Date`: mostra os carimbos da cena
└── styles/                                # global.css, theme.css — arquivos de estilo, fora da regra de export
```

### `src/composition`

```text
composition/                               # ÚNICO lugar que instancia adaptadores e lê o ambiente
├── README.md
├── environment/
│   ├── EnvironmentName.ts                 # 'development' | 'production' | 'test'
│   ├── Environment.ts
│   ├── environmentByMode.ts               # o modo do Vite → o ambiente, por tabela
│   ├── parseApiUrl.ts, parseEnvironmentName.ts
│   ├── rule/                              # hasHttpScheme, isApiBaseUrl
│   └── readEnvironment.ts                 # ÚNICO lugar com `import.meta.env`
├── buildLogSinks.ts                       # os sinks por ambiente, por tabela (`sinksByEnvironment`) — codigo/CONDICIONAIS.md
├── buildAdapters.ts                       # registrador, cliente HTTP, httpScenePlacementSaver, httpSceneSaver, systemInstantSource, randomIdSource…
├── buildUseCases.ts                       # adaptadores + fábricas dos casos de uso → UseCases
├── bootstrap.ts                           # lê o ambiente; se serve, sobe a aplicação (`startApp`); senão devolve o erro
├── startApp.ts, StartedApp.ts             # constrói os adaptadores, instala a captura global de erros e monta os casos de uso
├── AppRoot.tsx                            # o limite de erro, os casos de uso e a App: a raiz da interface
└── mountApp.tsx                           # a partida e a raiz do React: AppRoot, ou StartupFailure se o ambiente não serve
```

`src/main.tsx` **só inicializa**: importa o CSS e chama `mountApp` com a janela e o
elemento `#root`. Não tem regra, não instancia adaptador, não lê o ambiente.

### Testes (`tests/`)

```text
tests/                                     # espelha `src/`, pasta a pasta, fora de `src/`
├── domain/
│   ├── step/canMove.test.ts
│   ├── time/instant/parseInstant.test.ts
│   └── …                                  # um arquivo de teste por arquivo de produção
├── application/
│   └── scene/moveScene/createMoveScene.test.ts
├── infrastructure/
│   ├── http/httpClient.test.ts            # contra o contrato HTTP (servidor simulado)
│   └── time/systemInstantSource.test.ts   # com o relógio falso do Vitest
├── presentation/
│   ├── board/BoardColumn.test.tsx
│   └── scene/detail/…
├── fakes/                                 # fakes de porta — vivem aqui, nunca em src/
│   ├── sceneGatewayFake.ts                # só guarda a memória e declara os papéis
│   ├── logRecorderFake.ts                 # captura eventos e campos: prova "o log NÃO contém X"
│   ├── clockFake.ts                       # relógio fixo
│   └── idSourceFake.ts
├── factories/                             # fábricas programáticas — valores válidos por padrão, `with*` para variar
│   ├── aScene.ts
│   └── aBoard.ts
├── support/
│   └── setup.ts                           # setup do Vitest: jest-dom, limpeza, falha em `console.error` inesperado
├── architecture/                          # os testes que impõem esta página
│   ├── dependencyRule.test.ts             # camadas e pacotes permitidos
│   ├── oneExportPerFile.test.ts           # um export, mesmo nome do arquivo, sem `default`, sem declaração solta
│   ├── noBarrels.test.ts                  # nenhum `index.ts`, nenhum re-export
│   ├── absoluteImports.test.ts            # sem `../` entre pastas
│   ├── sideEffectsOnlyInInfrastructure.test.ts   # `console`, `Date`, `fetch` e `import.meta.env` só em seu lugar
│   ├── makeBrandUsage.test.ts             # `makeBrand` só nas funções de criação do próprio tipo
│   ├── noModuleLevelMutableState.test.ts  # nenhum `let`/`var`/`new Map`/`new Set` em escopo de módulo — runtime/ASSINCRONIA.md
│   └── exportsAreDocumented.test.ts       # ver codigo/DOCUMENTACAO.md
└── challenge/                             # os registros do desafio (ver docs/DESAFIO.md): baseline e contrato
    ├── baseline/
    └── contract/
```

---

## Regra de Dependência

**Dependências só fluem para dentro:**

```text
presentation → application → domain
infrastructure → application → domain
composition → todas
```

Ou seja:

- **Domínio** não importa nada do projeto nem de framework — nem React, nem
  navegador, nem biblioteca. Só o que a linguagem oferece.
- **Aplicação** importa apenas **Domínio**.
- **Infraestrutura** importa **Domínio** (e, se precisar, **Aplicação**) e
  implementa as portas definidas no domínio. Não importa React.
- **Apresentação** importa **Domínio** e **Aplicação** (os *tipos* dos casos de
  uso, não sua construção). **Nunca importa `infrastructure`**: ela recebe os casos
  de uso prontos pelo contexto.
- **Composição** importa tudo. É a única que instancia adaptadores e a única
  que importa `infrastructure`.

Qualquer dependência que viole essa regra é rejeitada em code review **ou
derruba o teste de arquitetura**.

### A Regra é Verificável, Não de Boa Vontade

Num projeto com pacotes separados, o grafo de dependências impede a violação em
compilação. Numa aplicação única, `import … from '@/infrastructure/…'` a partir
de `domain` **compila** — então a direção de dependência não pode viver só na
cabeça de ninguém. Três mecanismos, do mais forte ao mais fraco:

1. **Teste de arquitetura** (`tests/architecture/`) — lê o código de `src/` com a
   API do próprio compilador do TypeScript, que já é uma dependência de
   desenvolvimento, e falha quando encontra uma violação. **Sem biblioteca
   nova.** Um teste por regra, cada um com mensagem "arquivo: o que está
   errado". Foi construído um protótipo contra uma árvore com violações plantadas,
   e ele acusou **todas**: pacote proibido (`react` em `domain`), camada
   proibida (`infrastructure` importada por `domain` e por `presentation`),
   barrel, re-export, `export default`, mais de um export por arquivo, nome do
   export diferente do arquivo, declaração solta no topo, import relativo para
   fora da pasta, e `console`, `Date` e `fetch` fora de seu lugar — sem acusar os
   arquivos corretos.

   | Teste | O que acusa |
   |---|---|
   | `dependencyRule` | `import` de uma camada que a tabela proíbe; pacote proibido na camada |
   | `oneExportPerFile` | arquivo com 0 ou 2+ exports; nome do export ≠ nome do arquivo; `export default`; declaração não exportada no topo |
   | `noBarrels` | arquivo `index.*`; `export … from`; `export *` |
   | `absoluteImports` | `../` apontando para fora da pasta do arquivo |
   | `sideEffectsOnlyInInfrastructure` | `console`, `Date`, `fetch`, `performance`, `localStorage`, `sessionStorage`, `import.meta` e `try/catch` fora da pasta autorizada |
   | `makeBrandUsage` | `makeBrand` importado fora de uma função de criação do próprio tipo |

2. **Fronteira de `infrastructure`.** Dentro da camada tudo é exportado (cada
   peça tem teste), e nada fora dela — exceto `composition` — importa seus
   arquivos. É a mesma regra do item 1, listada à parte porque é a que protege a
   apresentação de conhecer o `fetch`.
3. **Revisão.** O revisor confronta cada `import` novo com a tabela de camadas.

> **Exceções declaradas, e só estas, ao `oneExportPerFile`:**
> a declaração `declare const brand: unique symbol` em `Brand.ts` (o símbolo
> existe só no sistema de tipos); os arquivos de declaração ambiente (`*.d.ts`);
> `src/main.tsx`, que não exporta nada; e os arquivos de estilo (`*.css`).
>
> **Se o projeto crescer**, o caminho natural é separar as camadas em **pacotes
> de um monorepo** (`domain`, `application`…): aí a regra volta a ser falha de
> resolução. Foi descartado agora para não complicar o `pnpm dev` de quem avalia
> o desafio — decisão registrada em [`DECISOES.md`](DECISOES.md).

---

## Onde Vivem Fakes e Fábricas de Teste

Toda implementação de uma porta usada **apenas** em teste (nunca em código de
produção) vive em `tests/`, espelhando a camada que a porta serve:

```text
tests/fakes/
├── sceneGatewayFake.ts            # implementa SceneGateway com memória
├── logRecorderFake.ts
└── …                              # um papel por arquivo, como em produção
```

Regras:

1. **Um fake não entra em `src/`.** Nenhum código de produção referencia um tipo
   de teste — se o adaptador só existe para teste, ele mora em `tests/`, e a
   raiz de composição de produção jamais o injeta.
2. **Fábricas são construídas no teste**, programaticamente — nunca carregadas
   de arquivos externos. O `api.json` do desafio é dado de **execução**, não
   fixture de teste.
3. **Fake de porta ≠ mock de detalhe.** Fake substitui uma porta inteira
   (fronteira real, sem I/O); mock de função interna é teste de detalhe de
   implementação, proibido. `vi.mock` de módulo do projeto não é usado — ver
   [`TESTES.md`](../qualidade/TESTES.md).

---

## Princípios de Organização

A árvore das seções acima define *onde* cada camada mora. Esta seção define,
dentro de cada pasta, *como* um arquivo deve ser organizado — regras que
costumam ficar implícitas e que aqui ficam explícitas, porque a disciplina de
"um export por arquivo" só tem valor se for seguida sem exceção silenciosa.

### 1. Um Export por Arquivo

Cada arquivo exporta **uma única peça**, e o nome do arquivo é o nome da peça.
Isso vale para função, componente, hook, tipo, interface, constante e tabela:

```text
// CORRETO
domain/step/canMove.ts                  → export const canMove
domain/step/StepId.ts                   → export type StepId
domain/step/FINAL_STEP.ts               → export const FINAL_STEP
presentation/scene/card/SceneCard.tsx   → export const SceneCard
presentation/scene/card/SceneCardProps.ts → export interface SceneCardProps

// ERRADO — várias peças empilhadas no mesmo arquivo
domain/step/steps.ts                    → export const nextStepsOf …
                                          export const firstStepOf …
                                          export const canMove …
```

**"É auxiliar, fica no mesmo arquivo" está proibido como justificativa de
coabitação.** Um helper não exportado, um tipo local, um componente interno —
cada um é uma razão de mudança distinta, mesmo pequeno, mesmo sem reuso
aparente:

```ts
// ERRADO — função auxiliar escondida na implementação (segunda razão de mudar, disfarçada)
const toDays = (ms: number): number => ms / 86_400_000;
export const daysBetween = (a: Instant, b: Instant): number => toDays(diffMs(a, b));

// CORRETO — extraída para arquivo próprio
// domain/time/toDays.ts
export const toDays = (ms: number): number => ms / 86_400_000;
```

Isto inclui as **variantes de uma união discriminada**: cada membro de
`RemoteData` ou de `MoveSceneError` é um arquivo próprio (`RemoteIdle.ts`,
`InvalidTransition.ts`), e o arquivo da união apenas as reúne.

**As props de um componente ficam em arquivo próprio**
(`SceneCardProps.ts`), porque a interface das props é uma peça distinta do
componente: outra pessoa pode precisar mudar o contrato de entrada sem tocar na
renderização, e o teste do componente importa só o tipo. Um **hook** é um
arquivo (`useBoard.ts`); um **reducer** é um arquivo, e **cada ação** que ele
trata é uma função em arquivo próprio, despachada por tabela
([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md), nível 3).

**A razão de mudar é cirúrgica: uma peça por arquivo, e isso vale também para as
operações de um tipo.** Não basta que as funções de um arquivo "tenham o mesmo
propósito". A pergunta é "o que faria este arquivo mudar?", e cada operação
distinta é uma resposta distinta.

O motivo é de equipe, não de estética. Com várias pessoas mexendo ao mesmo
tempo, duas operações no mesmo arquivo fazem duas pessoas competirem pelo mesmo
estado: conflito de *merge*, e alteração de uma que invalida o trabalho da outra.
Com cada peça em seu arquivo, **a dependência entre pessoas se inverte**: ninguém
espera ninguém terminar de editar um arquivo que ambos precisam; o que uma pessoa
espera é a peça *pronta* de que o seu componente depende — e essa espera é
explícita, está no `import`, e pode ser combinada de antemão pelo contrato (a
assinatura e o TSDoc), sem precisar do corpo.

```text
// ERRADO — um arquivo, várias razões de mudar
domain/scene/scene.ts            → o tipo, criar, validar, avançar, ordenar e exibir

// CORRETO — cada operação no seu arquivo; o tipo só descreve o dado
domain/scene/Scene.ts            → o formato da cena (e nada mais)
domain/scene/placeScene.ts       → avançar de etapa ou reordenar
domain/scene/sortScenes.ts       → ordenar
domain/scene/title/parseSceneTitle.ts → ler o título de fora
```

**Em `src/`, nenhuma declaração fica sem exportar: tudo é alcançável por
teste.** Marcar uma função como "não exportada" não dá direito de coabitação: o
que seria "um detalhe do componente" é uma segunda razão de mudar escondida no
mesmo arquivo, e, por não ser exportada, só se testa pelo caminho de fora, com
testes mais limitados do que seriam se a peça fosse pública. Quando uma função
auxiliar parece necessária, ela é uma peça: ganha arquivo próprio, exportada, com
teste. A regra vale para `src/`, e não para `tests/`: o código de teste não tem
teste, e exigir um seria um laço sem fim. Ainda assim, fakes e fábricas de teste
seguem a mesma estrutura, porque evoluem como o código de produção.

**Sem `export default`.** Todo export é nomeado: o nome é o mesmo no arquivo, no
`import` e na busca por texto. O que o React exige como `default` (`React.lazy`,
carregamento por rota) é tratado na composição por uma função própria, e não pelo
`export default` da peça.

**Como se faz sem perder a legibilidade de uso:** a operação é uma **função**
que recebe o dado como argumento (`placeScene(scene, placement)`), e funções que
precisam de colaboradores recebem-nos numa **fábrica** (`createMoveScene(deps)`),
que devolve a função pronta. Criar uma variante é uma função de criação em
arquivo próprio, e não um método estático dentro do arquivo que define o
contrato.

**Viés padrão: extrair, mesmo sem segundo consumidor visível.** Na dúvida entre
manter algo no mesmo arquivo só para justificá-lo junto de outro, o caminho
correto na maioria dos casos é arquivo próprio — um teste contra esse nome de
arquivo cobre exatamente aquela unidade, e o erro relatado aponta direto para o
arquivo certo.

As únicas exceções genuínas são a **função anônima sem identidade própria**,
usada inline e descartada imediatamente (um `(scene) => scene.step === step`
passado a `filter`), e os casos declarados em
[A Regra é Verificável](#a-regra-é-verificável-não-de-boa-vontade).

**Por quê:** localizar "onde está definido X" nunca deveria exigir busca — o
nome do arquivo já responde.

---

### 2. Pastas por Conceito, Não por Tipo Técnico

Dentro de cada camada, a organização é por **conceito de domínio**, não por tipo
técnico.

A **homogeneidade semântica decide a fronteira** da pasta (o que entra junto e o
que fica de fora) — mas isso **não faz da quantidade um critério irrelevante**.
Dizer "criar subpasta exige motivo semântico, não contagem" jamais pode virar a
justificativa para uma pasta plana com 30 arquivos "porque são todos do mesmo
conceito": pode ser verdade no papel e ainda assim descrever uma pasta ilegível.

Por isso a regra é **dupla**:

1. **Homogeneidade semântica** decide *onde* a subpasta nasce e *o que* ela
   contém — nunca quantidade sozinha, nunca tipo técnico.
2. **Acúmulo obriga a análise.** Sempre que uma pasta plana estiver juntando
   muitos arquivos, o PR analisa a criação de subpastas e registra a conclusão.
   Criar a subpasta é o padrão; manter a pasta plana é o que exige motivo
   explícito.

> **Régua de revisão:** passou de uma dúzia de arquivos na mesma pasta plana, a
> pergunta "por que ela ainda é plana?" precisa ser respondida no review — e a
> resposta nunca pode ser apenas "é tudo do mesmo conceito".

```text
// CORRETO — organizado por conceito
presentation/
  board/     Board.tsx, BoardColumn.tsx, useBoard.ts, state/, dnd/
  scene/     card/, detail/, form/, create/
  production/ ProductionPicker.tsx, useProductions.ts

// ERRADO — organizado por tipo técnico (o que o código inicial faz)
src/
  components/  Column, Scene, Modal, Card, Button, Header …   ← tudo misturado
  hooks/       useProduction
  reducers/    scenes
  contexts/    production
  utils/       cn
```

Isto vale **dentro de cada camada**. As próprias camadas (`domain`,
`application`, `infrastructure`, `presentation`, `composition`) são, por
construção, uma divisão técnica — e é a única que existe, porque é ela que
carrega a regra de dependência. **Não existem** as pastas `components/`,
`hooks/`, `utils/`, `helpers/`, `services/` ou `models/` como depósito de tudo: o
hook mora com o conceito que ele serve (`presentation/board/useBoard.ts`).

```text
// ERRADO — responsabilidades distintas misturadas na raiz da pasta
domain/scene/
├── Scene.ts
├── placeScene.ts
└── formatInstant.ts           ← formatação é apresentação, não regra da cena

// CORRETO — a fronteira da subpasta segue o motivo de mudar
domain/scene/
├── Scene.ts
└── placeScene.ts
presentation/format/
└── formatInstant.ts
```

**Por quê:** alterações de negócio tocam arquivos próximos uns dos outros,
facilitando navegação e code review — e o acúmulo é o sintoma mais visível de
que a fronteira deixou de ser óbvia. O inverso também vale: "a pasta está
pequena" nunca é motivo para misturar responsabilidades diferentes.

---

### 3. Imports Absolutos pelo Alias

Todo `import` que **sai da pasta do arquivo** usa o alias `@/`, que aponta para
`src/` (e para `tests/` nos testes, pelo alias `@tests/`). Um `import` relativo só
é permitido para um arquivo **na mesma pasta** (`./SceneCardProps`).

```ts
// CORRETO
import type { Scene } from '@/domain/scene/Scene';
import { canMove } from '@/domain/step/canMove';
import type { SceneCardProps } from './SceneCardProps';

// ERRADO — `../` quebra quando o arquivo muda de pasta, e esconde a camada de origem
import { canMove } from '../../../domain/step/canMove';
```

Duas razões: o teste de arquitetura lê a **camada** de origem direto do caminho
do `import`; e mover um arquivo de pasta — o que acontece com frequência numa
estrutura com muitas pastas pequenas — não obriga a reescrever os `import` dos
vizinhos.

Os **tipos** são importados com `import type`, e a diferença é imposta pelo
compilador (`verbatimModuleSyntax`).

Nomes de pasta: **camelCase, sem acento, sem hífen, sem sublinhado**
(`calendarDate`, `moveScene`). O nome do arquivo é o nome da peça.

| Peça | Nome do arquivo | Exemplo |
|---|---|---|
| função | `camelCase.ts` | `moveScene.ts` |
| componente | `PascalCase.tsx` | `SceneCard.tsx` |
| tipo, interface, união | `PascalCase.ts` | `StepId.ts`, `MoveSceneError.ts` |
| fábrica de um erro | `<tipo>Error.ts`, em `camelCase` | `invalidTransitionError.ts` (o tipo é `InvalidTransition.ts`) |
| props de um componente | `NomeProps.ts` | `SceneCardProps.ts` |
| hook | `useNome.ts` | `useBoard.ts` |
| constante | `UPPER_SNAKE.ts` | `FINAL_STEP.ts`, `DRAG_ACTIVATION_DELAY_MS.ts` |
| tabela de dados | `camelCase.ts` | `nextStepsOf.ts`, `firstStepOf.ts` |
| teste | espelha o arquivo + `.test` | `canMove.test.ts` |

**Dois nomes que só diferem na caixa não podem existir na mesma pasta.** Em macOS e Windows
`InvalidTransition.ts` e `invalidTransition.ts` são o mesmo arquivo, e o repositório não
clona. Por isso a fábrica de um erro leva o sufixo `Error` (`invalidTransitionError`), e a
função que cria um tipo de valor leva o prefixo `parse` (`parseSceneId`, `parsePosition`).

---

### 4. Interfaces de Porta no Domínio, Implementação na Infraestrutura

Interfaces que definem contratos entre aplicação e adaptador (portas) vivem no
**Domínio** (`domain/ports`). Sua implementação concreta (adaptador) vive na
**Infraestrutura**. A camada é vinculante; o arranjo interno (uma pasta `ports/`
única ou a porta junto do conceito que ela serve) é detalhe que o PR de criação
fixa — aqui, pasta única enquanto forem poucas.

```ts
// Domínio — define o contrato, uma operação por arquivo
// domain/ports/SceneSaver.ts
export interface SceneSaver {
  saveEdit(edited: Scene, changes: SceneChanges, actionId: ActionId): Promise<Result<Scene, SceneGatewayError>>;
}

// domain/ports/SceneGateway.ts — só compõe: cada operação mora em seu arquivo
export interface SceneGateway
  extends SceneFetcher, SceneSaver, SceneCreator, ScenePlacementSaver {}

// Infraestrutura — implementa o contrato usando `fetch`
// infrastructure/scene/httpSceneSaver.ts
export const httpSceneSaver = (http: HttpClient): SceneSaver => ({
  saveEdit: (edited, changes, actionId) => /* PATCH /scenes/:id só com `changes` e o `updatedAt`; converte a resposta em Result */,
});
```

Convenções: o **papel** da porta tem o nome do que ela faz (`SceneSaver`,
`SceneFetcher`), a composição termina em `Gateway`, e o adaptador leva o nome da
tecnologia na frente (`httpSceneSaver`, `memorySceneGateway`). **Sem prefixo
`I`** nas interfaces.

A **Aplicação** só declara e consome portas — nunca referencia um adaptador
concreto. Quem escolhe qual adaptador injetar é a composição, uma vez só (ver
[princípio 7](#7-raiz-de-composição-única)) — é a aplicação prática da inversão
de dependência que sustenta a decisão de camadas.

---

### 5. Casos de Uso São Funções na Aplicação

Cada caso de uso (ex.: `moveScene`, `updateScene`) é uma **função** isolada na
camada de Aplicação, numa pasta própria com tudo o que é dele (o tipo, as
dependências, o comando, as falhas, os passos). Ela recebe um comando e
devolve `Promise<Result<T, E>>`.

```ts
// application/scene/moveScene/MoveScene.ts — o tipo da função que a apresentação chama
export type MoveScene = (command: MoveSceneCommand) => Promise<Result<Scene, MoveSceneError>>;

// application/scene/moveScene/MoveSceneDeps.ts — as portas de que o caso precisa
export interface MoveSceneDeps {
  readonly scenes: SceneSaver;
  readonly clock: Clock;
  readonly log: LogRecorder;
}

// application/scene/moveScene/createMoveScene.ts — a fábrica: recebe as portas, devolve a função pronta
export const createMoveScene = (deps: MoveSceneDeps): MoveScene => async (command) => { /* passos em pipeline */ };
```

O caso de uso **orquestra e decide**; a regra está no domínio (`canMove`,
`placeScene`) e a persistência está na porta. O que cada passo faz mora em
sua própria função (`moveSceneSteps.ts`), e a emissão de log é uma função por
evento (`sceneMoved.ts`, `sceneMoveRejected.ts`).

**Um caso de uso, uma pasta — e nenhum caso de uso dentro de componente, de hook,
de adaptador ou da composição.** O componente traduz interação e delega; o caso
de uso decide; o adaptador executa. Quando um componente cresce lógica de
negócio, isso não é "componente grande aceitável" — é a responsabilidade no lugar
errado (ver [princípio 9](#9-anti-padrão-responsabilidade-misturada-na-composição-e-na-interface)).

---

### 6. Testes Espelham a Estrutura de Produção

`tests/` espelha `src/`, pasta a pasta, com cada arquivo de teste terminando em
`.test.ts` ou `.test.tsx`.

```text
src/domain/step/canMove.ts                       →  tests/domain/step/canMove.test.ts
src/application/scene/moveScene/createMoveScene.ts → tests/application/scene/moveScene/createMoveScene.test.ts
src/presentation/board/BoardColumn.tsx           →  tests/presentation/board/BoardColumn.test.tsx
```

Se a estrutura de teste para de espelhar a de produção, o teste passa a apontar
para um lugar que ninguém olha ao mudar o código. Como cada peça tem seu arquivo,
**cada peça tem seu teste** — e um teste de arquitetura pode listar as peças de
`src/` sem arquivo de teste correspondente.

> **Convenção de descoberta**: o `vitest` descobre qualquer arquivo
> `*.test.ts(x)`; o espelhamento é convenção do projeto, não exigência da
> ferramenta.

---

### 7. Raiz de Composição Única

A `composition` é o único lugar onde adaptadores são instanciados, onde o
ambiente é lido e onde as dependências são injetadas. Nenhuma outra camada
instancia um adaptador, lê `import.meta.env` ou cria um relógio.

```ts
// composition/buildUseCases.ts — a raiz de composição
export const buildUseCases = (adapters: Adapters): UseCases => ({
  loadScenes: createLoadScenes({ scenes: adapters.scenes, log: adapters.log }),
  moveScene: createMoveScene({ scenes: adapters.scenes, clock: adapters.clock, log: adapters.log }),
  /* … */
});
```

Regras decorrentes, que diferem do uso comum de React:

- **Nenhum módulo da `presentation` cria um adaptador** nem tem valor padrão que
  o construa. O contexto dos casos de uso **não tem valor padrão funcional**: sem
  o provider, o hook falha com mensagem clara — e o teste de componente envolve o
  componente num provider com fakes.
- **Nenhum singleton com efeito colateral no escopo do módulo.** Um `const x =
  createAdapter()` no topo de um arquivo executa ao ser importado, antes de
  qualquer teste poder trocá-lo.
- **`import.meta.env` só em `composition/environment/readEnvironment.ts`**: o resto
  do código recebe o ambiente como valor tipado.
- **Dependência por parâmetro** (de função ou de fábrica), nunca por importação
  direta de um adaptador.

`src/main.tsx` **não tem regra de negócio** — só inicializa a aplicação. Tipo de
domínio ou caso de uso declarado dentro dele ou de uma peça da composição é
anti-padrão (ver [princípio 9](#9-anti-padrão-responsabilidade-misturada-na-composição-e-na-interface)).

---

### 8. Nenhum Tipo Interno Cruza Fronteiras Sem Validação

O que vem de fora — resposta da API, valor de um evento, parâmetro de URL — entra
como **`unknown`**, é validado **num único ponto** da borda e só então vira tipo
do domínio. O que sai do domínio para a API é construído por uma função própria
(`sceneToJson`), e **não** é o objeto do domínio serializado direto.

```ts
// CORRETO — a borda valida e converte; o domínio nunca vê o formato bruto da API
// infrastructure/scene/sceneFromJson.ts
export const sceneFromJson = (body: unknown): Result<Scene, MalformedResponse> => { /* … */ };

// ERRADO — o formato da API vaza para o domínio e para a tela (foi o que o código inicial fazia:
// o objeto cru do servidor, com `columnId` e `version`, circulava pelos componentes)
const scenes = (await response.json()) as Scene[];
```

O mesmo vale no sentido inverso: o corpo de uma requisição **não** é montado na
interface. A `presentation` entrega um **comando** (`MoveSceneCommand`), e é o
adaptador que decide o corpo, o verbo e a rota. Foi assim, no código inicial,
que a tela chegou a gravar com o verbo errado: a interface conhecia o formato do
servidor.

---

### 9. Anti-Padrão: Responsabilidade Misturada na Composição e na Interface

**Nunca** defina tipos de domínio, casos de uso ou regras dentro de
`src/main.tsx`, de peças da `composition`, de adaptadores, de componentes ou de
hooks.

```tsx
// ERRADO — regra de negócio, chamada de API e estado misturados no componente de página
// (é o que `pages/Studio` e `contexts/production.tsx` fazem hoje)
export const Studio = () => {
  const [state, dispatch] = useReducer(sceneReducer, initial);
  useEffect(() => { fetch(`${import.meta.env.VITE_API_URL}/scenes`).then(/* … */); }, []);
  const onDragEnd = (e) => { if (e.active.data.current.step !== e.over.data.current.step) dispatch(/* … */); };
  /* … */
};
```

```text
// CORRETO — cada responsabilidade em sua camada
// domain/step/canMove.ts                    — a regra "só avança uma etapa"
// application/scene/moveScene/…              — o caso de uso (valida, grava, registra)
// infrastructure/scene/httpSceneSaver.ts     — o `fetch`
// presentation/board/useBoard.ts             — junta o estado e chama os casos de uso
// presentation/board/Board.tsx               — só renderiza
// composition/buildUseCases.ts               — só liga as peças
```

O equivalente na interface é o **componente gordo**: orquestrar a chamada a um
caso de uso é papel do hook; decidir se uma movimentação é permitida, não — era
exatamente o que o `Studio` fazia.

**Por quê:** um arquivo que mistura composição com regra é o único lugar onde a
ordem de montagem passa a importar para o comportamento — é a origem estrutural
dos "bugs que só aparecem com a tela inteira montada".

---

### 10. Profundidade Hierárquica é a Solução, Não o Problema

A organização limpa é obrigatória, e a regra da homogeneidade semântica
(princípio 2) **não pode ser invocada para sobreviver ao acúmulo**: sempre que
uma pasta plana parecer que está juntando arquivos demais, a análise de
subpastas é obrigatória — e o resultado esperado, na maioria dos casos, é criar.

Mais vale profundidade bem nomeada — mesmo muitos níveis, cada um com um nome
que se explica sozinho — do que cinquenta arquivos jogados na raiz de uma pasta,
ou duas ou três subpastas criadas às pressas com arquivos mal distribuídos entre
elas. Profundidade mal feita se conserta renomeando, unindo ou movendo arquivos;
pasta plana gigante se conserta só reorganizando a navegação inteira — e cada
arquivo novo piora o custo. Como os `import` são absolutos (princípio 3), mover
um arquivo de pasta custa o `import` de quem o usa, e nada além.

O que é proibido é a **divisão arbitrária**, não a profundidade:

```text
// ERRADO — dividido por volume, sem mudança de motivo
presentation/scene/scene1/
presentation/scene/scene2/

// ERRADO — acumulado na pasta plana, mesmo semanticamente homogêneo (ver princípio 2)
presentation/scene/            # 30+ arquivos no mesmo nível

// CORRETO — dividido por motivo de mudança (se a pasta crescer)
presentation/scene/
├── card/
├── detail/
├── form/
└── create/
```

Três erros que continuam proibidos: dividir por número (`scene1/`, `scene2/` —
vazio de significado), dividir antes de achar o eixo (conceito, fluxo, tipo — os
arquivos ficam espalhados e o motivo de mudança volta a cruzar pastas), e criar
subpasta cosmética de 1–2 arquivos só para parecer organizado.

---

### 11. Cada Tipo em Seu Lugar

Síntese de tudo acima — a referência rápida de revisão:

```text
1 Arquivo = 1 Responsabilidade = 1 Export

Regra de domínio pura / função de domínio    -> domain/{conceito}/
Tipo de valor, tipo de marca, constante      -> domain/{conceito}/
Interface de porta                           -> domain/ports/
Hierarquia de erro                           -> domain/errors/{categoria}/
Result<T, E>, pipeline, regra (Rule)         -> domain/result/, domain/pipeline/, domain/rule/
Caso de uso (função + comando + falhas)      -> application/{conceito}/{operacao}/
Adaptador de porta                           -> infrastructure/{conceito}/
Conversão JSON ⇄ domínio (a borda)           -> infrastructure/{conceito}/   (`*FromJson`, `*ToJson`)
Implementação de log, relógio, ids           -> infrastructure/{log,time,id}/
Componente, props, hook, reducer, estilo     -> presentation/{conceito}/
Primitivo de interface (Button, Input)       -> presentation/ui/
Formatação para exibição                     -> presentation/format/
Montagem de adaptadores e casos de uso       -> composition/   (só composição)
Leitura do ambiente (`import.meta.env`)      -> composition/environment/
Fake de porta (só teste)                     -> tests/fakes/
Fábrica de dados de teste                    -> tests/factories/
Teste unitário/integração                    -> tests/ espelhando a produção
Teste de arquitetura                         -> tests/architecture/
```

---

## Decisões de Estrutura

Este projeto é uma aplicação única de um desafio técnico. As escolhas abaixo são
**decisões**, não deriva — cada uma está registrada em
[`DECISOES.md`](DECISOES.md):

| Decisão | Escolha | Motivo |
|---|---|---|
| Unidade de camada | pastas num pacote único | `pnpm dev` simples para quem avalia; separar em pacotes é o próximo passo se crescer |
| Imposição da regra | teste de arquitetura sobre a árvore sintática do compilador + revisão | o pacote único não bloqueia `import`; sem biblioteca nova |
| Granularidade | um export por arquivo, inclusive funções, props e variantes de união | menos conflito de *merge*; a dependência entre pessoas passa a ser entre peças prontas, e não entre edições de um mesmo arquivo |
| Barrels (`index.ts`) | proibidos | um barrel é o arquivo que todos editam ao mesmo tempo; também esconde a camada de origem do `import` |
| `export default` | proibido | o nome precisa ser o mesmo no arquivo, no `import` e na busca |
| Imports | absolutos pelo alias `@/`; relativos só na mesma pasta | o teste lê a camada pelo caminho; mover arquivo não quebra vizinhos |
| Organização das camadas | por conceito, nunca por tipo técnico | o que muda junto mora junto |
| Testes | `tests/` espelhando `src/`, fora de `src/` | a regra "tudo exportado e sem declaração solta" vale só para `src/` |
| Composição | única, em `composition/`; `main.tsx` só inicia | só uma camada conhece o `fetch`, e a interface fica testável com fakes |
| Interface e a API | a `presentation` nunca importa `infrastructure` | a tela não conhece `fetch`, verbos nem formato do servidor |
| Dependências novas | nenhuma para impor estas regras | o compilador do TypeScript já está no projeto |

---

## Documentação

```text
docs/
├── PADRONIZACAO_INDEX.md
├── DESAFIO.md
└── padronizacao/
    ├── fundamentos/      # DECISOES, ESTRUTURA (este documento)
    ├── codigo/           # VALORES, CONDICIONAIS, DOCUMENTACAO, INTERFACE
    ├── qualidade/        # TESTES, ERROS, VALIDACAO, SEGURANCA, PERFORMANCE, API, BUILD, CICD
    └── runtime/          # COMMITS, OBSERVABILIDADE, ASSINCRONIA
```

Cada documento vive exatamente em uma dessas pastas, sem duplicação de
conteúdo: quando dois documentos tocam o mesmo assunto, um detalha a regra e o
outro aponta para ele.

Fora de `docs/`, cada camada tem seu `README.md` na raiz da pasta, **vivo junto
com a camada** (nasce com ela, muda no mesmo PR que mudou o contrato) — ver
[`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#readmes-por-camada). Este
documento faz o mesmo para a **árvore inteira**: mesma disciplina, mesma
consequência de ficar velho.

---

## Checklist de Estrutura

Antes de abrir um PR que cria ou move arquivo:

- [ ] O arquivo está na pasta da camada certa (tabela da Visão Geral)?
- [ ] A direção da dependência segue "só para dentro" (nenhum `import` novo contra a tabela)?
- [ ] O teste `dependencyRule` continua passando?
- [ ] Nenhum pacote novo foi acrescentado, nem usado numa camada que não o permite?
- [ ] O arquivo exporta **uma única peça**, com o nome do arquivo, e nenhuma declaração solta no topo?
- [ ] Nenhum `index.ts`, nenhum re-export e nenhum `export default`?
- [ ] Os `import` fora da pasta são absolutos (`@/…`), e os `import type` usam `import type`?
- [ ] A subpasta nova existe por motivo de mudança (fronteira semântica), não só por volume ou por número?
- [ ] Alguma pasta plana acumulou arquivos? Se sim, a análise de subpastas foi feita no PR — e manter plana tem motivo explícito?
- [ ] Nenhuma regra de negócio nasceu em componente, hook, adaptador, `main.tsx` ou peça da composição?
- [ ] A `presentation` não importa `infrastructure`, e só a `composition` instancia adaptadores e lê `import.meta.env`?
- [ ] `console`, `new Date`, `fetch` e `localStorage` estão somente na pasta de `infrastructure` que os autoriza?
- [ ] O dado de fora entra como `unknown` e é validado num ponto da borda, e o corpo de requisição não é montado na interface?
- [ ] Fake e fábrica ficaram em `tests/`, nunca em `src/`?
- [ ] Há um arquivo de teste espelhando o arquivo novo?
- [ ] **A árvore deste documento foi atualizada no mesmo PR**, se a estrutura mudou?
- [ ] Se a mudança é escolha arquitetural (não apenas arranjo), ela foi registrada em [`DECISOES.md`](DECISOES.md)?
- [ ] O README da camada afetada descreve o estado atual (não o de quando nasceu)?

---

**[Índice →](../../PADRONIZACAO_INDEX.md)**
