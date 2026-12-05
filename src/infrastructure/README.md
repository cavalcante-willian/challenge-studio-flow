# infrastructure

Camada de infraestrutura: **a conversa com o que o sistema não controla**. Implementa as portas que o
domínio define e é a única que conhece o `fetch`, o relógio e o armazenamento do navegador. Depende de
`domain` e de `application`, e **nunca** de `presentation` nem de `composition`: a interface chega aos
adaptadores pela composição, sem conhecê-los. A regra é verificada por teste, não por convenção:
`dependencyRule` lê os `import` de cada arquivo.

É a **fronteira de entrada e de saída de dados**. O que chega de fora entra como `unknown` e só vira
tipo do domínio depois de validado; o que sai é um tipo de fronteira por operação, e nunca o objeto do
domínio inteiro. É também o único lugar onde se captura exceção com `try/catch`: o que o ambiente lança
é convertido, uma vez, num erro de domínio, e nenhuma exceção atravessa para dentro.

## Propósito

- **`http/`** — o cliente HTTP, que nunca lança: toda saída é um `Result`. Está dividido em dois
  níveis, e cada pasta muda por um motivo próprio.
  - **`http/contract`** — o que os adaptadores veem do cliente. `HttpClient` tem uma única operação,
    `request`. `HttpRequest` é o que um adaptador pede: o verbo (`GET` ou `PATCH`), a rota relativa à
    base, a consulta, o corpo (`undefined` numa leitura), o `ActionId` do gesto e o que um **404
    significa nesta rota** (`onNotFound`), porque só a rota sabe o que ele quer dizer: numa rota de
    recurso, a cena que sumiu; numa listagem, um status inesperado. `HttpSuccess` é o que o cliente
    devolve de uma resposta de sucesso: o corpo como `unknown` e a leitura de um cabeçalho, porque há
    dado que só vem nele (o total de uma lista). `HttpFailure` é a falha que o cliente devolve, `HttpClientConfig` é o que a
    composição lhe entrega (a base da API, o prazo, o `Fetcher` e o log) e `Fetcher` é a função que
    envia pela rede, com a forma do `fetch`, de modo que o teste a troca por uma resposta que ele
    escolhe.
  - **`http/pipeline`** — os sete passos da requisição, **nesta ordem**, que é parte do contrato.
    `createHttpClient` só declara a ordem: mede o tempo, monta a URL e as opções, envia e segue pelo
    ramo em que houve resposta (`onResponse`) ou pelo em que não houve (`onNoResponse`).
    - **`request/`** (passos 1 a 3): `buildUrl` junta a base, a rota e a consulta com `URL`, e nunca por
      concatenação de texto, preservando o caminho da base (`/v1`) e codificando cada parâmetro, na
      ordem em que vêm; `requestHeaders` envia o `ActionId` como `X-Request-Id`, e `contentTypeHeader`
      declara o formato do corpo só quando há corpo, para uma leitura não declarar um corpo que não
      existe; `requestInit` leva o verbo, o corpo em JSON, `credentials: 'omit'` e o sinal, que
      `requestSignal` monta: o prazo (`AbortSignal.timeout`) combinado, por `AbortSignal.any`, com o
      `signal` de quem pediu (`HttpRequest.signal`, opcional), e a requisição aborta pelo que vier
      primeiro.
    - **`transport/`** (passo 4): `send` é o único passo que toca a rede e converte a rejeição do
      `fetch` em falha de domínio. `toTransportFailure` distingue o prazo estourado (`isTimeout`,
      `TimeoutError`), o cancelamento de quem pediu (`isCancellation`, `AbortError`, por
      `cancelledOrNetwork`) e a rede indisponível, e só o log vê a diferença: para quem chama, os três
      são `NetworkFailure`, e o valor de uma requisição cancelada nunca é lido.
    - **`response/`** (passos 5 e 6): `classify` decide **pelo status, antes de olhar o corpo**: o 404 é o
      que a rota diz (`failureByStatus`), e qualquer outro status de erro é `UnexpectedStatus`
      (`failureFor`). Isso importa porque o 400 e o 500 do servidor do desafio respondem HTML, e o 500
      traz a pilha com caminhos de arquivo: classificar primeiro evita um erro de sintaxe do JSON, e o
      corpo de erro nunca é lido. `readBody` lê só o corpo de sucesso, como `unknown`, e `successOf` o
      entrega junto da leitura dos cabeçalhos da resposta.
    - **`completion/`** (passo 7): `httpRequestCompleted` (`http.request_completed`, `info` ou `error`
      se o status é 5xx), `httpRequestFailed` (`http.request_failed`, `error`), `requestSuperseded`
      (`http.request_superseded`, `debug`: ser superado não é falha) e `observeBody`, que registra o corpo
      malformado sem alterar o resultado. `onNoResponse` escolhe o evento pela tabela
      `loggerByFailureKind`, uma entrada por tipo de falha de transporte, e não por `if`. A duração vem do relógio monotônico
      (`monotonicNow` e `elapsedSince`), e nunca da diferença entre dois `Date.now()`. Nenhum evento leva o
      corpo da requisição nem o da resposta.
- **`json/`** — os leitores de campo do JSON (`recordFrom`, `arrayFrom`, `textFrom`,
  `optionalTextFrom`, `numberFrom` e `countFrom`), que servem a qualquer adaptador: devolvem o valor
  ou `MalformedResponse`. `arrayFrom` lê uma lista, e cada item continua `unknown`. `countFrom` lê um
  texto de algarismos, como o de um cabeçalho, como número: o texto vazio, o com sinal, o com ponto e
  o em notação científica são recusados (`isDigitsOnly`), porque `Number("")` seria zero e um total
  que não foi enviado não pode virar zero.
  `optionalTextFrom` lê o campo opcional: ausente e `null` significam o mesmo, "sem valor", e viram o
  texto vazio. Ficam fora de `http/` porque ler JSON
  não é falar com a rede.
- **`production/`** — o adaptador de produções e a fronteira entre o JSON e o domínio.
  `httpProductionFetcher` implementa `ProductionFetcher` com um `GET` em `/productions`, levando ao
  cliente o sinal de cancelamento de quem pediu. Uma listagem não tem recurso que possa sumir, e por
  isso um 404 é um status inesperado, e a falha do cliente, que o tipo admite como integração ou
  recurso que sumiu, é estreitada para integração por `integrationFailureOf` (em `http/contract`). A
  resposta vira a lista de `Production` em `productionsFromJson`, que lê cada item com
  `productionFromJson`: o `id` (`productionIdFrom`) e o `name` (`productionNameFrom`, com algum
  caractere que não é espaço) e as `steps` são obrigatórios, a `description` é opcional e ausente vale
  o texto vazio, e um campo desconhecido, como o `author`, é ignorado. As etapas são lidas por
  `step/stepsFromJson`, item a item por `stepFromJson` (`id` inteiro de 1 em diante e `label`
  obrigatórios, `description` opcional): a lista não pode ser vazia nem repetir `id`, e a ordem em
  que vem é a do fluxo. Uma lista com um item inválido não é entregue pela
  metade, e é `MalformedResponse`.
- **`scene/`** — o adaptador de cenas e a fronteira entre o JSON e o domínio.
  `httpSceneCreator` implementa `SceneCreator` com um `POST` em `/scenes`, que o cliente HTTP passa a
  aceitar (`HttpRequest.method` ganha `POST`; um `201` é sucesso, como todo `2xx`). O corpo é
  `SceneCreatePayload`, a cena **inteira**, porque o servidor guarda o que recebe: o `id` que o cliente
  gerou, os campos, a etapa, a posição e os dois carimbos como texto ISO-8601, com o episódio como
  texto, montado por `sceneCreateToJson` sempre na mesma ordem. Nunca o `columnId` nem a `version`. Um
  404 numa criação é um status inesperado, e um `id` repetido o servidor recusa com um status de erro,
  que também é `UnexpectedStatus`. A resposta só vira `Scene` depois de validada.
  `httpScenePlacementSaver` implementa `ScenePlacementSaver` com um `PATCH` em `/scenes/{id}` (`PUT`
  substituiria o registro inteiro e apagaria o que o corpo não traz), com o id codificado na rota. O
  corpo é `ScenePlacementPayload`, com `step`, `position` e o carimbo da atualização (`updatedAt`),
  porque mover também é atualizar, montado por `scenePlacementToJson` sempre na mesma ordem. O
  carimbo de criação nunca vai: o servidor o guarda, e ele não muda. `httpSceneSaver` implementa
  `SceneSaver` com o mesmo `PATCH`, mas o corpo, `SceneEditPayload`, traz **só os campos da edição**
  e o `updatedAt`, montado por `sceneEditToJson`: a etapa e a posição nunca vão numa edição, para ela
  não sobrescrever um lugar que outro gesto acabou de gravar. Todo campo vai como **texto**, como o
  contrato o guarda: o episódio é o número `2` no domínio e `"2"` no JSON. A resposta só vira `Scene` em
  `sceneFromJson`, que junta três leituras: `sceneBoardFrom` (o que o quadro precisa: `id`, `productionId`,
  `step` e `position`), `sceneDetailsFrom` (o que a pessoa vê e edita: `title`, `description`, `episode` e
  `recordLocation`) e `sceneStampsFrom` (os carimbos `createdAt` e `updatedAt`, lidos por `stampFrom`:
  ausente, `null` ou vazio é a cena nunca carimbada, como as dos dados de partida, e um texto que não
  é um instante é `MalformedResponse`). Cada campo tem o seu leitor, que usa o `parse*` do domínio
  (`sceneIdFrom`, `stepFrom`, `positionFrom`, `titleFrom`, `descriptionFrom`, `episodeFrom` e
  `recordLocationFrom`). Campo obrigatório ausente ou de tipo errado é `MalformedResponse`, e campo que
  o domínio não conhece é ignorado: `columnId`, `version` e o `recordDate` do código inicial, que a
  cena não tem mais. O `episode` chega como **texto** (`"10"`), como o contrato manda, e um número no
  JSON é recusado. A descrição e o local são opcionais: ausentes ou `null` valem o mesmo que vazios.

  `httpSceneFetcher` implementa `SceneFetcher` com um `GET` em `/scenes`, levando ao cliente o sinal
  de cancelamento de quem pediu. A paginação é do servidor:
  `scenePageQueryToParams` monta a consulta sempre na mesma ordem (a produção, a etapa, a ordenação
  por posição com desempate pelo id, a página e o limite), com o campo e o sentido fixos, e nunca a partir de
  texto de fora. O limite vai sempre, para nunca depender do padrão do servidor. Um 404 numa listagem
  é um status inesperado, e não uma cena que sumiu. A resposta vira `ScenePage` em `scenePageFrom`:
  `scenesFromJson` lê o corpo como uma lista de cenas (uma cena inválida torna a página inteira
  `MalformedResponse`, e ela não é entregue pela metade), e `totalCountFrom` lê o total do cabeçalho
  `X-Total-Count` (`TOTAL_COUNT_HEADER`). Sem o cabeçalho, ou com um valor que não é um inteiro não
  negativo, a resposta é `MalformedResponse`, porque o contador da coluna mentiria.
- **`log/`** — o destino do log: implementa a porta `LogRecorder` do domínio, que é a única superfície
  que o resto do código vê, e é o único lugar que conhece o `console`. Cada pasta muda por um motivo.
  - **`log/contract`** — `LogSink`, o destino de uma linha já pronta: uma operação, `write(level, line)`.
    O destino só decide se a linha passa e onde ela cai.
  - **`log/mask`** — o que nunca pode sair, em duas camadas. A primeira é o **nome do campo**:
    `sensitiveFieldNames` é uma lista fechada (`token`, `password`, `senha`, `secret`, `authorization`,
    `cookie`, `email`, `apikey`), e `isSensitiveName` a consulta sem diferenciar a caixa nem `-` e `_`;
    o valor de um campo assim vira `***`, qualquer que seja o tipo. A segunda é uma rede de segurança
    **por padrão de texto**: `knownSecretPatterns` reconhece `Bearer …`, um JWT e `?token=…` numa URL, e
    `maskSecretPatterns` os troca por `***`. É uma rede, e não uma garantia: `password=hunter2` solto no
    texto passa. A defesa principal é o nome do campo e não registrar o valor. Nenhuma expressão tem
    repetição aninhada, e um teste com texto hostil de 400 mil caracteres confere o tempo (ReDoS).
  - **`log/line`** — o texto de uma linha: `instante NÍVEL [actionId] evento campo=valor… sessionId=…`.
    `formatLogLine` só junta as partes. O `actionId` vai entre colchetes, ou `-` quando o evento não
    tem gesto, e o `sessionId` fecha a linha. `valueTextOf` escreve só valores simples (texto, número,
    booleano, `null` e `undefined`): um objeto, uma lista ou uma função viram `[omitted]`, porque o
    objeto inteiro pode trazer o que ninguém previu. `singleLine` troca por `_` a quebra de linha, os
    caracteres de controle e os separadores Unicode, de modo que um valor com `\n` não forja uma linha
    que o sistema nunca escreveu (injeção de log).
  - **`log/sink`** — os destinos. `consoleLogSink(minimum)` escreve só do nível mínimo para cima, no
    método do `console` de mesmo nome (`consoleWriters`, o **único arquivo do projeto** que usa o
    `console`): é isso que mantém o console da pessoa sem ruído em produção.
  - **`log/recorder`** — `sinkLogRecorder`, o `LogRecorder` do projeto: pede o instante à porta
    `InstantSource`, monta a linha e a entrega a **todos** os destinos. `deliver` isola cada entrega: um
    destino que lança não derruba o gesto da pessoa nem impede os outros de receber, porque registrar é
    diagnóstico e a ação vale mais do que o seu registro.

- **`id/`** — `randomIdSource`, o `IdSource` do navegador: um UUID v4 novo a cada chamada, montado
  com `crypto.getRandomValues`: o `crypto.randomUUID` só existe em contexto seguro, e numa página
  servida por HTTP em outro endereço (um celular na mesma rede) a aplicação nem subiria.
- **`browser/`** — `captureGlobalErrors`, a última rede do que acontece fora de qualquer `try` e fora
  da renderização: ouve o `error` e o `unhandledrejection` da janela e registra cada um como um
  evento `critical` (`app.uncaught_error` e `app.unhandled_rejection`), com o nome, a mensagem e a
  pilha. Não trata nada nem esconde nada, e o navegador segue como seguiria. Instala-se uma vez, na
  partida. `GlobalErrorTarget` é só o que ela pede à janela.
- **`time/`** — `systemInstantSource`, o `InstantSource` do projeto e o **único código que usa `Date`**:
  lê o relógio de parede e o devolve em UTC. Serve para carimbar eventos, e nunca para medir duração,
  que é do relógio monotônico do cliente HTTP. `instantOrThrow` marca o texto como `Instant` e lança se
  o relógio estiver acima do ano 275760, que `toISOString` escreve num formato que o `Instant` não aceita.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**, e uma subpasta por
**motivo de mudança**, e não por volume. `pipeline/` tem uma pasta por etapa da requisição, e a raiz dela
só tem o que junta as etapas. Não há `index.ts` nem `export default`, e nenhum import sobe de pasta.

Saída real de `tree src/infrastructure --noreport`, com um comentário por arquivo. Regenere e cole aqui a
cada PR que mudar a árvore:

```text
src/infrastructure
├── browser                                   # a janela do navegador
│   ├── captureGlobalErrors.ts                # o erro e a promessa rejeitada que ninguém tratou viram evento `critical`
│   └── GlobalErrorTarget.ts                  # o que a captura pede à janela: ouvir os dois eventos
├── http                                      # o cliente HTTP
│   ├── contract                              # o que os adaptadores veem do cliente
│   │   ├── Fetcher.ts                        # a função que envia pela rede, com a forma do fetch
│   │   ├── HttpClientConfig.ts               # base, prazo, fetcher e log
│   │   ├── HttpClient.ts                     # a única operação: request
│   │   ├── HttpFailure.ts                    # integração ou recurso que sumiu
│   │   ├── HttpRequest.ts                    # verbo, rota, consulta, corpo, gesto e o 404
│   │   └── HttpSuccess.ts                    # o corpo como unknown e a leitura de um cabeçalho
│   └── pipeline                              # os sete passos, por etapa
│       ├── completion                        # passo 7: registrar a conclusão
│       │   ├── elapsedSince.ts               # quanto tempo passou, pelo relógio monotônico
│       │   ├── httpRequestCompleted.ts       # http.request_completed
│       │   ├── httpRequestFailed.ts          # http.request_failed
│       │   ├── loggerByFailureKind.ts        # o registro de cada tipo de falha de transporte, como dado
│       │   ├── monotonicNow.ts               # a única leitura de relógio do cliente
│       │   ├── NoResponseLogger.ts           # o tipo de quem registra uma requisição sem resposta
│       │   ├── observeBody.ts                # registra o corpo malformado, sem alterar o resultado
│       │   └── requestSuperseded.ts          # http.request_superseded: quem pediu cancelou
│       ├── createHttpClient.ts               # só a ordem dos passos
│       ├── Exchange.ts                       # log, pedido e hora de início de uma requisição
│       ├── HttpOutcome.ts                    # o desfecho: a resposta de sucesso, ou a falha
│       ├── onNoResponse.ts                   # o ramo sem resposta
│       ├── onResponse.ts                     # o ramo com resposta: registra, classifica e lê
│       ├── request                           # passos 1 a 3: montar a requisição
│       │   ├── buildUrl.ts                   # base, rota e consulta com URL, sem concatenar texto
│       │   ├── contentTypeHeader.ts          # o formato do corpo, só quando há corpo
│       │   ├── requestHeaders.ts             # Accept, Content-Type e X-Request-Id
│       │   ├── requestInit.ts                # verbo, corpo, credenciais e sinal
│       │   └── requestSignal.ts              # o prazo combinado com o cancelamento de quem pediu
│       ├── response                          # passos 5 e 6: classificar e ler o corpo
│       │   ├── classify.ts                   # decide pelo status, antes de olhar o corpo
│       │   ├── failureByStatus.ts            # o que cada status de erro significa, como dado
│       │   ├── failureFor.ts                 # a falha de um status, ou UnexpectedStatus
│       │   ├── readBody.ts                   # o corpo de sucesso como unknown
│       │   └── successOf.ts                  # o sucesso: o corpo e a leitura dos cabeçalhos
│       └── transport                         # passo 4: enviar
│           ├── cancelledOrNetwork.ts         # cancelado por quem pediu, ou a rede falhou?
│           ├── isCancellation.ts             # foi quem pediu que cancelou?
│           ├── isTimeout.ts                  # foi o prazo que estourou?
│           ├── send.ts                       # o único passo que toca a rede
│           ├── toTransportFailure.ts         # o que o fetch lançou, como falha de domínio
│           └── TransportFailure.ts           # a falha e o tipo dela para o log
├── id                                        # o gerador de identificadores
│   └── randomIdSource.ts                     # IdSource com crypto.getRandomValues
├── json                                      # leitores de campo do JSON
│   ├── ABSENT_VALUES.ts                      # o que um campo opcional vale quando não veio
│   ├── arrayFrom.ts                          # o JSON como lista, ou MalformedResponse
│   ├── countFrom.ts                          # um texto de algarismos como número
│   ├── isRecord.ts                           # o valor é um objeto simples
│   ├── numberFrom.ts                         # um campo como número, ou MalformedResponse
│   ├── optionalTextFrom.ts                   # um campo opcional como texto: ausente ou null é vazio
│   ├── recordFrom.ts                         # o JSON como objeto, ou MalformedResponse
│   ├── rule                                  # regras de leitura
│   │   └── isDigitsOnly.ts                   # só algarismos, de um a quinze
│   └── textFrom.ts                           # um campo como texto, ou MalformedResponse
├── log                                       # o destino do log
│   ├── contract                              # o que um destino é
│   │   └── LogSink.ts                        # a única operação: write(level, line)
│   ├── line                                  # o texto de uma linha
│   │   ├── actionIdOf.ts                     # o actionId do evento, ou - quando não há gesto
│   │   ├── fieldText.ts                      # o campo como nome=valor, com o valor mascarado
│   │   ├── formatLogLine.ts                  # só junta as partes da linha
│   │   ├── isActionIdField.ts                # o campo é o actionId, mostrado entre colchetes
│   │   ├── levelLabel.ts                     # o nível em maiúsculas e alinhado
│   │   ├── LEVEL_WIDTH.ts                    # a largura do nome do nível
│   │   ├── LogLineParts.ts                   # o que se sabe de um evento ao montar a linha
│   │   ├── maskedValueOf.ts                  # o valor do campo como vai à linha
│   │   ├── NO_ACTION_ID.ts                   # o que a linha mostra quando não há gesto
│   │   ├── OMITTED_VALUE.ts                  # o que fica no lugar de um valor que não é simples
│   │   ├── plainValueTypes.ts                # os tipos de valor que viram texto
│   │   ├── singleLine.ts                     # quebra de linha e controle viram _
│   │   ├── typeNameOf.ts                     # o tipo do valor, com null à parte
│   │   └── valueTextOf.ts                    # o valor simples como texto, ou [omitted]
│   ├── mask                                  # o que nunca pode sair
│   │   ├── isSensitiveName.ts                # o nome de campo é de um dado sensível?
│   │   ├── knownSecretPatterns.ts            # Bearer, JWT e credencial na consulta de uma URL
│   │   ├── MASKED_VALUE.ts                   # o que fica no lugar do valor: ***
│   │   ├── maskSecretPatterns.ts             # troca as formas conhecidas de segredo no texto
│   │   ├── SecretPattern.ts                  # uma forma de segredo e o que a substitui
│   │   └── sensitiveFieldNames.ts            # a lista fechada de nomes sensíveis
│   ├── recorder                              # o LogRecorder do projeto
│   │   ├── deliver.ts                        # entrega a um destino sem deixá-lo derrubar o gesto
│   │   ├── SinkLogRecorderConfig.ts          # a fonte de instante, o sessionId e os destinos
│   │   └── sinkLogRecorder.ts                # monta a linha e a entrega a todos os destinos
│   └── sink                                  # os destinos
│       ├── consoleLogSink.ts                 # escreve no console, do nível mínimo para cima
│       └── consoleWriters.ts                 # o método do console de cada nível
├── production                                # o adaptador de produções
│   ├── httpProductionFetcher.ts              # GET das produções em /productions
│   ├── productionFromJson.ts                 # a borda de entrada: unknown → Production
│   ├── productionIdFrom.ts                   # o campo id como ProductionId
│   ├── productionNameFrom.ts                 # o campo name: texto com algum caractere que não é espaço
│   └── productionsFromJson.ts                # a borda de entrada de uma lista de produções
├── README.md                                 # este arquivo
├── step                                      # as etapas de uma produção
│   ├── stepFromJson.ts                       # a borda de entrada: unknown → Step
│   └── stepsFromJson.ts                      # a lista: não vazia, ids únicos, na ordem do fluxo
├── scene                                     # o adaptador de cenas
│   ├── descriptionFrom.ts                    # o campo description como SceneDescription
│   ├── episodeFrom.ts                        # o campo episode: texto do servidor → EpisodeNumber
│   ├── httpSceneCreator.ts                   # POST de uma cena nova em /scenes
│   ├── httpSceneFetcher.ts                   # GET de uma página em /scenes
│   ├── httpScenePlacementSaver.ts            # PATCH de step e position em /scenes/{id}
│   ├── httpSceneSaver.ts                     # PATCH dos campos editados em /scenes/{id}
│   ├── positionFrom.ts                       # o campo position como Position
│   ├── recordLocationFrom.ts                 # o campo recordLocation como RecordLocation
│   ├── sceneBoardFrom.ts                     # o que o quadro precisa: id, productionId, step e position
│   ├── httpSceneCounter.ts                   # GET de uma cena em /scenes, só para contar as de uma produção
│   ├── sceneTotalFrom.ts                     # o total de cenas de uma produção, lido do cabeçalho
│   ├── sceneTotalQueryToParams.ts            # os parâmetros do pedido que só conta: a produção e uma página de uma cena
│   ├── SceneCreatePayload.ts                 # o corpo do POST da criação: a cena inteira, em texto
│   ├── sceneCreateToJson.ts                  # a borda de saída da criação: Scene → corpo
│   ├── SceneEditPayload.ts                   # o corpo do PATCH da edição: campos em texto e updatedAt
│   ├── sceneEditToJson.ts                    # a borda de saída da edição: campos → corpo
│   ├── sceneDetailsFrom.ts                   # o que a pessoa vê e edita
│   ├── sceneFromJson.ts                      # a borda de entrada: unknown → Scene validada
│   ├── sceneIdFrom.ts                        # o campo id como SceneId
│   ├── scenePageFrom.ts                      # a resposta da listagem: as cenas e o total
│   ├── scenePageQueryToParams.ts             # a consulta da página, sempre na mesma ordem
│   ├── ScenePlacementPayload.ts              # o corpo do PATCH: step, position e updatedAt
│   ├── scenePlacementToJson.ts               # a borda de saída: Scene → corpo
│   ├── scenesFromJson.ts                     # a borda de entrada de uma lista de cenas
│   ├── sceneStampsFrom.ts                    # os carimbos createdAt e updatedAt
│   ├── stampFrom.ts                          # um carimbo de tempo: ausente é a cena nunca carimbada
│   ├── stepFrom.ts                           # o campo step como número de etapa (só o formato)
│   ├── titleFrom.ts                          # o campo title como SceneTitle
│   ├── totalCountFrom.ts                     # o cabeçalho de total como TotalCount
│   └── TOTAL_COUNT_HEADER.ts                 # o nome do cabeçalho: X-Total-Count
└── time                                      # o relógio de parede
    ├── instantOrThrow.ts                     # marca o texto como Instant, ou lança
    └── systemInstantSource.ts                # InstantSource com o relógio do sistema
```

## Exemplo de uso

```ts
// a composição monta o cliente uma vez, com a base lida do ambiente e o `fetch` de verdade
const http = createHttpClient({ baseUrl, timeoutMs: 5000, fetcher: fetch, log });

// o adaptador é o que o caso de uso recebe, no lugar da porta
const saver = httpScenePlacementSaver(http);
const moveScene = createMoveScene({ saver, log, ids, instants });
```

Um `PATCH /scenes/7` que o servidor responde com 404 chega ao caso de uso como `SceneNotFound`, e um 500
em HTML como `UnexpectedStatus`, sem exceção e sem o corpo do erro em lugar nenhum.

```ts
// o registrador do projeto: o instante vem da porta, e o destino é uma tabela da composição
const log = sinkLogRecorder({ instants, sessionId, sinks: [consoleLogSink('info')] });

logAt(log, 'info', 'scene.moved', logFieldOf('actionId', id), logFieldOf('to', 3));
// → 2026-11-27T15:25:46.276Z INFO     [20355dae] scene.moved to=3 sessionId=9f1c
// com o mínimo 'warn', o mesmo evento `info` não chegaria ao console
```

## Dependências externas

Nenhuma. A camada usa só o que o navegador e o Node oferecem (`fetch` por parâmetro, `URL`,
`AbortSignal`, `performance` e `console`). Não depende de biblioteca de requisição: o cliente é escrito sobre o
`fetch`, e é a composição que o entrega.

## Testes

Vitest, sem dependência nova. Os testes **não** moram aqui: ficam em `tests/infrastructure/`,
espelhando estes pacotes, e rodam no ambiente `node`, onde `Response` e `AbortSignal.timeout` são os de
verdade. Nada sai pela rede: o `fetch` é trocado por `fetcherFake`, e o cliente, nos testes dos
adaptadores, por `httpClientFake`; os dois guardam o que receberam. As respostas de teste
(`jsonResponse`, `jsonResponseWithHeaders` e `htmlResponse`, esta com o começo de uma pilha) ficam em
`tests/support/http/`. O `httpClientFake` responde o corpo que o teste manda e os cabeçalhos que ele
declara, e um cabeçalho que não declarou é ausente. No
log, `logSinkFake` guarda as linhas que recebeu e `instantSourceFake` devolve os instantes que o teste
escolhe; o `console` é espionado com `vi.spyOn`, e nunca escrito de verdade.

### Executar

```bash
pnpm vitest run tests/infrastructure tests/architecture
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige que
toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.
Atualize-a a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `createHttpClient` | `createHttpClient.test.ts`, o pipeline inteiro contra o `fetcherFake`: a URL, o verbo, os cabeçalhos, o corpo e o prazo que saem; 200, 404, 500 e 400 em HTML, corpo malformado, rede e prazo; que **nunca rejeita**; e o log de cada caso, sem o corpo |
| `onResponse`, `onNoResponse` | os dois `*.test.ts` de mesmo nome (a conclusão registrada, a duração, e **classificar antes de ler**: o 500 em HTML não tem o corpo lido) |
| `buildUrl`, `contentTypeHeader`, `requestHeaders`, `requestInit` | os quatro `*.test.ts` de mesmo nome (base com e sem caminho, barras, segmento já codificado, a consulta codificada na ordem em que vem, o corpo vazio que não declara formato, `X-Request-Id`, sem credencial, prazo que dispara com `TimeoutError`, e o sinal de quem pediu que aborta a requisição) |
| `requestSignal` | `requestSignal.test.ts` (só o prazo quando não há sinal, o sinal de quem pediu que aborta com `AbortError`, o prazo que continua valendo com ele, e o sinal já abortado que nasce abortado; sem combinar o sinal, quatro testes caem) |
| `send`, `toTransportFailure`, `isTimeout` | os três `*.test.ts` de mesmo nome (a resposta passa como veio, o status não importa, a rejeição vira falha de transporte, e prazo, cancelamento e rede se distinguem) |
| `isCancellation`, `cancelledOrNetwork` | os dois `*.test.ts` de mesmo nome (só um `AbortError` é cancelamento, e prazo, rede, texto, objeto solto, `null` e `undefined` não) |
| `requestSuperseded`, `loggerByFailureKind`, `NoResponseLogger` | `requestSuperseded.test.ts` e `loggerByFailureKind.test.ts` (o evento em `debug` com o gesto, a rota e a duração, nunca a consulta nem o corpo; uma entrada por tipo de falha de transporte, e nenhuma a mais; `NoResponseLogger` é só o tipo) |
| `classify`, `failureByStatus`, `failureFor`, `readBody`, `successOf` | os cinco `*.test.ts` de mesmo nome (só o 404 tem significado próprio, todo outro status é `UnexpectedStatus` com o status, um corpo que não é JSON ou está vazio é `MalformedResponse`, e o cabeçalho lido sem diferenciar a caixa, ou `null` se não veio) |
| `arrayFrom`, `isDigitsOnly`, `countFrom` | os três `*.test.ts` de mesmo nome (a lista como veio, e o objeto, o `null` e o texto recusados; só algarismos de um a quinze, e o vazio, o sinal, o ponto e a notação científica recusados, sem `Number("")` virar zero) |
| `totalCountFrom`, `TOTAL_COUNT_HEADER`, `scenesFromJson`, `scenePageFrom`, `scenePageQueryToParams` | os cinco `*.test.ts` de mesmo nome (o total do cabeçalho, e o ausente ou inválido recusado; a lista de cenas na ordem, a coluna vazia que não é erro e a cena inválida que derruba a página inteira; o total que não sai do tamanho da página; e a consulta na ordem fixa, com o limite sempre presente) |
| `sceneTotalFrom`, `sceneTotalQueryToParams` | os dois `*.test.ts` de mesmo nome (o total lido do cabeçalho, sem olhar o corpo, e o cabeçalho ausente ou inválido recusado; a produção, uma página de uma cena e o limite sempre enviado, na mesma ordem) |
| `httpSceneCounter` | `httpSceneCounter.test.ts` (o `GET` só da produção e de uma página de uma cena, com o gesto, o mesmo sinal levado ao cliente, o total do cabeçalho e não o tamanho do corpo, o total ausente como `MalformedResponse`, o 404 como `UnexpectedStatus` e as falhas do cliente repassadas) |
| `httpSceneFetcher` | `httpSceneFetcher.test.ts` (o `GET` em `/scenes` com a consulta, sem corpo e com o gesto, o mesmo sinal levado ao cliente, a página lida com o total, o 404 como `UnexpectedStatus`, o total ausente como `MalformedResponse` e as falhas do cliente repassadas) |
| `httpRequestCompleted`, `httpRequestFailed`, `observeBody`, `elapsedSince`, `monotonicNow` | os cinco `*.test.ts` de mesmo nome (o nível por status, os campos combinados e **só** eles, e o relógio monotônico, que não depende do `Date`) |
| `isRecord`, `recordFrom`, `textFrom`, `numberFrom` | os quatro `*.test.ts` de mesmo nome (cada tipo aceito, e `null`, lista, texto e número recusados onde não servem) |
| `ABSENT_VALUES`, `optionalTextFrom` | os dois `*.test.ts` de mesmo nome (`undefined` e `null` lidos como o texto vazio, o texto como veio, e número, booleano, lista e objeto recusados) |
| `titleFrom`, `descriptionFrom`, `episodeFrom`, `recordLocationFrom` | os quatro `*.test.ts` de mesmo nome (o valor válido, o campo opcional ausente ou `null` como vazio, o episódio só como texto de inteiro positivo, e o excesso, o controle e o tipo errado recusados com `MalformedResponse`) |
| `stampFrom`, `sceneStampsFrom` | os dois `*.test.ts` de mesmo nome (o instante lido como carimbo registrado, o ausente, o `null` e o vazio como a cena nunca carimbada, e o número, a data sem hora e o instante sem milissegundos recusados com `MalformedResponse`) |
| `sceneBoardFrom`, `sceneDetailsFrom` | os dois `*.test.ts` de mesmo nome (cada um lê só os seus campos, e cada campo inválido é `MalformedResponse`) |
| `scenePlacementToJson`, `sceneIdFrom`, `stepFrom`, `positionFrom` | os quatro `*.test.ts` de mesmo nome (só `step` e `position`, na mesma ordem, e o campo ausente, vazio, zero, negativo ou fracionário recusado: o `step` da cena só tem o formato conferido aqui, e se a etapa existe na produção é do domínio) |
| `sceneFromJson` | `sceneFromJson.test.ts` (a cena válida com o episódio já como número, os campos desconhecidos ignorados, entre eles o `recordDate` do código inicial, a descrição e o local ausentes ou nulos lidos como vazios, os carimbos lidos ou ausentes, as pontas do título tiradas, os corpos inválidos, e que o corpo recebido não vai ao erro) |
| `sceneEditToJson` | `sceneEditToJson.test.ts` (só os campos da edição e o `updatedAt`, o episódio como texto, o texto vazio como valor, e nunca o id, a etapa, a posição nem o carimbo de criação) |
| `sceneCreateToJson` | `sceneCreateToJson.test.ts` (a cena inteira, com o episódio como texto e os carimbos como texto ISO, o texto vazio como valor, nunca o `columnId` nem a `version`, e sempre na mesma ordem) |
| `stepFromJson`, `stepsFromJson` | os dois `*.test.ts` de mesmo nome (o id, o nome e a descrição lidos, a descrição ausente como vazia, campo desconhecido ignorado; id que não é inteiro de 1 em diante, nome vazio, lista vazia, ids repetidos e item inválido como `MalformedResponse`; a ordem da lista preservada) |
| `productionIdFrom`, `productionNameFrom`, `productionFromJson`, `productionsFromJson` | os quatro `*.test.ts` de mesmo nome (o id, o nome e as etapas lidos, a descrição ausente ou `null` como texto vazio, um campo desconhecido ignorado, e cada campo obrigatório ausente, vazio ou de outro tipo como `MalformedResponse`; a lista na ordem do servidor, a vazia como lista, e uma lista com um item inválido recusada inteira) |
| `captureGlobalErrors` | `captureGlobalErrors.test.ts` (o erro que ninguém tratou vira `app.uncaught_error` e a promessa rejeitada vira `app.unhandled_rejection`, ambos `critical`; só registra, e não impede o evento de seguir) |
| `httpProductionFetcher` | `httpProductionFetcher.test.ts` (o `GET` em `/productions` sem consulta nem corpo e com o gesto, o mesmo sinal levado ao cliente, as produções lidas na ordem do corpo, o 404 como `UnexpectedStatus`, a falha de recurso que sumiu estreitada para 404 inesperado, `MalformedResponse` e a falha do cliente repassada) |
| `integrationFailureOf` | `integrationFailureOf.test.ts` (a falha de integração passa como veio, e a de recurso que sumiu vira um 404 inesperado) |
| `httpSceneCreator` | `httpSceneCreator.test.ts` (o `POST` em `/scenes` com a cena inteira e o gesto, o episódio como texto no corpo, a cena como o servidor a confirmou, o 404 como `UnexpectedStatus`, `MalformedResponse` e a falha do cliente repassada; com o verbo trocado, dois testes caem) |
| `httpSceneSaver` | `httpSceneSaver.test.ts` (o `PATCH` só com os campos da edição, o id codificado na rota, a cena como o servidor a confirmou, o 404 como `SceneNotFound`, `MalformedResponse` e a falha do cliente repassada) |
| `httpScenePlacementSaver` | `httpScenePlacementSaver.test.ts` (o `PATCH`, o id codificado na rota, a cena como o servidor a confirmou, o 404 como `SceneNotFound` com o id da cena e a resposta inválida como `MalformedResponse`) |
| `sensitiveFieldNames`, `isSensitiveName`, `MASKED_VALUE` | os três `*.test.ts` de mesmo nome (a lista fechada, `Authorization` e `api_key` reconhecidos sem diferenciar caixa nem separador, e `tokenCount` e `t` não) |
| `knownSecretPatterns`, `maskSecretPatterns` | os dois `*.test.ts` de mesmo nome (a consulta de uma URL, `Bearer` e JWT mascarados, o texto inocente intacto, o `password=` solto documentado como o que não pega, e o texto hostil de 400 mil caracteres em menos de 500 ms) |
| `singleLine`, `typeNameOf`, `plainValueTypes`, `valueTextOf`, `OMITTED_VALUE` | os cinco `*.test.ts` de mesmo nome (a quebra de linha e o separador Unicode viram `_`, o texto forjado fica numa linha só, e um objeto, uma lista, uma função, um erro e um símbolo são retidos) |
| `maskedValueOf`, `fieldText`, `isActionIdField`, `actionIdOf` | os quatro `*.test.ts` de mesmo nome (o campo sensível vira `***` qualquer que seja o tipo, e o `actionId` ausente vira `-`) |
| `levelLabel`, `LEVEL_WIDTH`, `NO_ACTION_ID`, `formatLogLine` | os quatro `*.test.ts` de mesmo nome (a linha do exemplo da documentação, sem campos, sem `actionId`, com segredo e com quebra de linha) |
| `consoleWriters`, `consoleLogSink` | os dois `*.test.ts` de mesmo nome (cada nível no método de mesmo nome e só nele, e o corte por nível mínimo) |
| `deliver`, `sinkLogRecorder` | os dois `*.test.ts` de mesmo nome (o instante e o `sessionId` acrescentados, a mesma linha em todos os destinos, o segredo mascarado e o destino que lança sem derrubar quem registra) |
| `randomIdSource` | `randomIdSource.test.ts` (um UUID v4, e dois identificadores diferentes) |
| `instantOrThrow`, `systemInstantSource` | os dois `*.test.ts` de mesmo nome (o instante no formato com milissegundos e `Z`, o relógio acompanhado a cada chamada, e o relógio fora da faixa que lança) |
| Estrutura da camada | os testes de `tests/architecture`, entre eles o `sideEffectsOnlyInInfrastructure` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `HttpClient`, `HttpRequest`, `HttpSuccess`, `HttpFailure`, `HttpClientConfig`, `Fetcher` | `createHttpClient.test.ts`, `httpScenePlacementSaver.test.ts` e `httpSceneFetcher.test.ts` | são o contrato e as formas dos dados, sem valor em execução |
| `Exchange`, `HttpOutcome`, `TransportFailure`, `ScenePlacementPayload` | os testes de quem os recebe ou devolve | são formas de dados |
| `LogSink`, `SecretPattern`, `LogLineParts`, `SinkLogRecorderConfig` | os testes de quem os recebe ou devolve | são o contrato e as formas dos dados |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #4 | Nasce a camada: o cliente HTTP (`http/contract` e `http/pipeline`, com os sete passos por etapa), os leitores de JSON (`json`) e o adaptador `httpScenePlacementSaver` de `ScenePlacementSaver`, com a fronteira JSON ⇄ domínio (`scene`). |
| #5 | Nasce `log`: o `sinkLogRecorder`, que implementa a porta `LogRecorder`, com a máscara por nome de campo e por padrão de texto, a linha única e o destino `consoleLogSink`, que escreve do nível mínimo para cima. O registro passa a ter destino, e o `consoleWriters` é o único arquivo do projeto que usa o `console`. |
| #6 | Nascem `id` (`randomIdSource`, o `IdSource` com `crypto.randomUUID`) e `time` (`systemInstantSource`, o `InstantSource` e o único código que usa `Date`). |
| #7 | `sceneFromJson` passa a ler a cena inteira: `title`, `description`, `episode` (texto do servidor, que vira número), `recordDate` e `recordLocation`, com um leitor por campo e a leitura de campo opcional (`optionalTextFrom`). A descrição, a data e o local ausentes valem vazios. |
| #9 | O cliente HTTP passa a ler: `HttpRequest` ganha o verbo `GET`, a consulta e o corpo `undefined`, e o `onNotFound` devolve qualquer `HttpFailure`. `HttpClient` passa a devolver `HttpSuccess` (o corpo e a leitura de um cabeçalho), o que muda o retorno de `request`. Nasce o `httpSceneFetcher`, que implementa `SceneFetcher` com um `GET` paginado em `/scenes` e lê o total de `X-Total-Count`, e os leitores `arrayFrom` e `countFrom`. |
| #10 | `sceneFromJson` passa a ler os carimbos `createdAt` e `updatedAt` (`sceneStampsFrom` e `stampFrom`): ausentes valem a cena nunca carimbada. O `PATCH` de lugar passa a levar o `updatedAt`, e nunca o `createdAt`, e o `ScenePlacementPayload` ganha o campo. |
| #11 | Sai o leitor `recordDateFrom`: o `recordDate` do código inicial passa a ser um campo que o domínio não conhece, e é ignorado na leitura, como o `columnId` e o `version`. |
| #13 | Acrescenta `httpSceneSaver`, que grava a edição dos campos de uma cena com um `PATCH` só com os campos editados, em texto, e o `updatedAt` (`SceneEditPayload` e `sceneEditToJson`). |
| #16 | `HttpRequest` ganha o `signal` opcional, combinado com o prazo por `requestSignal`; um `AbortError` é falha de transporte `cancelled`, registrada como `http.request_superseded` (`debug`) pela tabela `loggerByFailureKind`; o `console` ganha o método `debug`; `httpSceneFetcher` leva o sinal ao cliente. |
| #17 | `secretPatterns` passa a se chamar `knownSecretPatterns`: o tipo é `SecretPattern`, a lista das formas conhecidas é `knownSecretPatterns`, e os dois nomes deixam de diferir só pelo plural e pela primeira letra. |
| #19 | Acrescenta `httpSceneCreator`, que grava a cena nova com um `POST` em `/scenes`, com a cena inteira em texto (`SceneCreatePayload` e `sceneCreateToJson`); `HttpRequest.method` ganha `POST`. |
| #22 | Acrescenta `httpProductionFetcher`, que busca as produções com um `GET` em `/productions`, e os leitores `productionFromJson`, `productionsFromJson`, `productionIdFrom` e `productionNameFrom`; `integrationFailureOf` estreita a falha do cliente para integração numa listagem. |
| #27 | Acrescenta `browser/captureGlobalErrors`, que registra como `critical` o erro e a promessa rejeitada que ninguém tratou; `consoleWriters` escreve `critical` em `console.error`. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/infrastructure/
```
