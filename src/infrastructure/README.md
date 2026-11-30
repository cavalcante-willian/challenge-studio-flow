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
    `request`. `HttpRequest` é o que um adaptador pede: o verbo, a rota relativa à base, o corpo, o
    `ActionId` do gesto e o que um **404 significa nesta rota** (`onNotFound`), porque só a rota sabe
    de que recurso se trata. `HttpFailure` é o que o cliente devolve, `HttpClientConfig` é o que a
    composição lhe entrega (a base da API, o prazo, o `Fetcher` e o log) e `Fetcher` é a função que
    envia pela rede, com a forma do `fetch`, de modo que o teste a troca por uma resposta que ele
    escolhe.
  - **`http/pipeline`** — os sete passos da requisição, **nesta ordem**, que é parte do contrato.
    `createHttpClient` só declara a ordem: mede o tempo, monta a URL e as opções, envia e segue pelo
    ramo em que houve resposta (`onResponse`) ou pelo em que não houve (`onNoResponse`).
    - **`request/`** (passos 1 a 3): `buildUrl` junta a base e a rota com `URL`, e nunca por
      concatenação de texto, preservando o caminho da base (`/v1`); `requestHeaders` envia o `ActionId`
      como `X-Request-Id`; `requestInit` leva o verbo, o corpo em JSON, `credentials: 'omit'` e um
      prazo (`AbortSignal.timeout`).
    - **`transport/`** (passo 4): `send` é o único passo que toca a rede e converte a rejeição do
      `fetch` em falha de domínio. `toTransportFailure` e `isTimeout` distinguem o prazo estourado da
      rede indisponível, e só o log vê a diferença: para a pessoa, os dois são `NetworkFailure`.
    - **`response/`** (passos 5 e 6): `classify` decide **pelo status, antes de olhar o corpo**: o 404 é o
      que a rota diz (`failureByStatus`), e qualquer outro status de erro é `UnexpectedStatus`
      (`failureFor`). Isso importa porque o 400 e o 500 do servidor do desafio respondem HTML, e o 500
      traz a pilha com caminhos de arquivo: classificar primeiro evita um erro de sintaxe do JSON, e o
      corpo de erro nunca é lido. `readBody` lê só o corpo de sucesso, como `unknown`.
    - **`completion/`** (passo 7): `httpRequestCompleted` (`http.request_completed`, `info` ou `error`
      se o status é 5xx), `httpRequestFailed` (`http.request_failed`, `error`) e `observeBody`, que
      registra o corpo malformado sem alterar o resultado. A duração vem do relógio monotônico
      (`monotonicNow` e `elapsedSince`), e nunca da diferença entre dois `Date.now()`. Nenhum evento leva o
      corpo da requisição nem o da resposta.
- **`json/`** — os leitores de campo do JSON (`recordFrom`, `textFrom` e `numberFrom`), que servem a
  qualquer adaptador: devolvem o valor ou `MalformedResponse`. Ficam fora de `http/` porque ler JSON
  não é falar com a rede.
- **`scene/`** — o adaptador de cenas e a fronteira entre o JSON e o domínio.
  `httpScenePlacementSaver` implementa `ScenePlacementSaver` com um `PATCH` em `/scenes/{id}` (`PUT`
  substituiria o registro inteiro e apagaria o que o corpo não traz), com o id codificado na rota. O
  corpo é `ScenePlacementPayload`, só com `step` e `position`, montado por `scenePlacementToJson` sempre
  na mesma ordem. A resposta só vira `Scene` em `sceneFromJson`, que usa os `parse*` do domínio (via
  `sceneIdFrom`, `stepFrom` e `positionFrom`): campo ausente ou de tipo errado é `MalformedResponse`, e
  campo que o domínio não conhece (`columnId`, `version`) é ignorado.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**, e uma subpasta por
**motivo de mudança**, e não por volume. `pipeline/` tem uma pasta por etapa da requisição, e a raiz dela
só tem o que junta as etapas. Não há `index.ts` nem `export default`, e nenhum import sobe de pasta.

Saída real de `tree src/infrastructure --noreport`, com um comentário por arquivo. Regenere e cole aqui a
cada PR que mudar a árvore:

```text
src/infrastructure
├── http                                      # o cliente HTTP
│   ├── contract                              # o que os adaptadores veem do cliente
│   │   ├── Fetcher.ts                        # a função que envia pela rede, com a forma do fetch
│   │   ├── HttpClientConfig.ts               # base, prazo, fetcher e log
│   │   ├── HttpClient.ts                     # a única operação: request
│   │   ├── HttpFailure.ts                    # integração ou recurso que sumiu
│   │   └── HttpRequest.ts                    # verbo, rota, corpo, gesto e o que um 404 significa
│   └── pipeline                              # os sete passos, por etapa
│       ├── completion                        # passo 7: registrar a conclusão
│       │   ├── elapsedSince.ts               # quanto tempo passou, pelo relógio monotônico
│       │   ├── httpRequestCompleted.ts       # http.request_completed
│       │   ├── httpRequestFailed.ts          # http.request_failed
│       │   ├── monotonicNow.ts               # a única leitura de relógio do cliente
│       │   └── observeBody.ts                # registra o corpo malformado, sem alterar o resultado
│       ├── createHttpClient.ts               # só a ordem dos passos
│       ├── Exchange.ts                       # log, pedido e hora de início de uma requisição
│       ├── HttpOutcome.ts                    # o desfecho: o corpo como unknown, ou a falha
│       ├── onNoResponse.ts                   # o ramo sem resposta
│       ├── onResponse.ts                     # o ramo com resposta: registra, classifica e lê
│       ├── request                           # passos 1 a 3: montar a requisição
│       │   ├── buildUrl.ts                   # base e rota com URL, sem concatenar texto
│       │   ├── requestHeaders.ts             # Accept, Content-Type e X-Request-Id
│       │   └── requestInit.ts                # verbo, corpo, credenciais e prazo
│       ├── response                          # passos 5 e 6: classificar e ler o corpo
│       │   ├── classify.ts                   # decide pelo status, antes de olhar o corpo
│       │   ├── failureByStatus.ts            # o que cada status de erro significa, como dado
│       │   ├── failureFor.ts                 # a falha de um status, ou UnexpectedStatus
│       │   └── readBody.ts                   # o corpo de sucesso como unknown
│       └── transport                         # passo 4: enviar
│           ├── isTimeout.ts                  # foi o prazo que estourou?
│           ├── send.ts                       # o único passo que toca a rede
│           ├── toTransportFailure.ts         # o que o fetch lançou, como falha de domínio
│           └── TransportFailure.ts           # a falha e o tipo dela para o log
├── json                                      # leitores de campo do JSON
│   ├── isRecord.ts                           # o valor é um objeto simples
│   ├── numberFrom.ts                         # um campo como número, ou MalformedResponse
│   ├── recordFrom.ts                         # o JSON como objeto, ou MalformedResponse
│   └── textFrom.ts                           # um campo como texto, ou MalformedResponse
├── README.md                                 # este arquivo
└── scene                                     # o adaptador de cenas
    ├── httpScenePlacementSaver.ts            # PATCH de step e position em /scenes/{id}
    ├── positionFrom.ts                       # o campo position como Position
    ├── sceneFromJson.ts                      # a borda de entrada: unknown → Scene validada
    ├── sceneIdFrom.ts                        # o campo id como SceneId
    ├── ScenePlacementPayload.ts              # o corpo do PATCH: step e position
    ├── scenePlacementToJson.ts               # a borda de saída: Scene → corpo
    └── stepFrom.ts                           # o campo step como StepId
```

## Exemplo de uso

```ts
// a composição monta o cliente uma vez, com a base lida do ambiente e o `fetch` de verdade
const http = createHttpClient({ baseUrl, timeoutMs: 5000, fetcher: fetch, log });

// o adaptador é o que o caso de uso recebe, no lugar da porta
const saver = httpScenePlacementSaver(http);
const moveScene = createMoveScene({ saver, log, ids });
```

Um `PATCH /scenes/7` que o servidor responde com 404 chega ao caso de uso como `SceneNotFound`, e um 500
em HTML como `UnexpectedStatus`, sem exceção e sem o corpo do erro em lugar nenhum.

## Dependências externas

Nenhuma. A camada usa só o que o navegador e o Node oferecem (`fetch` por parâmetro, `URL`,
`AbortSignal`, `performance`). Não depende de biblioteca de requisição: o cliente é escrito sobre o
`fetch`, e é a composição que o entrega.

## Testes

Vitest, sem dependência nova. Os testes **não** moram aqui: ficam em `tests/infrastructure/`,
espelhando estes pacotes, e rodam no ambiente `node`, onde `Response` e `AbortSignal.timeout` são os de
verdade. Nada sai pela rede: o `fetch` é trocado por `fetcherFake`, e o cliente, nos testes dos
adaptadores, por `httpClientFake`; os dois guardam o que receberam. As respostas de teste
(`jsonResponse` e `htmlResponse`, esta com o começo de uma pilha) ficam em `tests/support/http/`.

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
| `buildUrl`, `requestHeaders`, `requestInit` | os três `*.test.ts` de mesmo nome (base com e sem caminho, barras, segmento já codificado, `X-Request-Id`, sem credencial, prazo que dispara com `TimeoutError`) |
| `send`, `toTransportFailure`, `isTimeout` | os três `*.test.ts` de mesmo nome (a resposta passa como veio, o status não importa, a rejeição vira falha de transporte, e prazo e rede se distinguem) |
| `classify`, `failureByStatus`, `failureFor`, `readBody` | os quatro `*.test.ts` de mesmo nome (só o 404 tem significado próprio, todo outro status é `UnexpectedStatus` com o status, e um corpo que não é JSON ou está vazio é `MalformedResponse`) |
| `httpRequestCompleted`, `httpRequestFailed`, `observeBody`, `elapsedSince`, `monotonicNow` | os cinco `*.test.ts` de mesmo nome (o nível por status, os campos combinados e **só** eles, e o relógio monotônico, que não depende do `Date`) |
| `isRecord`, `recordFrom`, `textFrom`, `numberFrom` | os quatro `*.test.ts` de mesmo nome (cada tipo aceito, e `null`, lista, texto e número recusados onde não servem) |
| `scenePlacementToJson`, `sceneIdFrom`, `stepFrom`, `positionFrom` | os quatro `*.test.ts` de mesmo nome (só `step` e `position`, na mesma ordem, e o campo ausente, vazio, fora do fluxo, negativo ou fracionário recusado) |
| `sceneFromJson` | `sceneFromJson.test.ts` (a cena válida, os campos desconhecidos ignorados, dez corpos inválidos, e que o corpo recebido não vai ao erro) |
| `httpScenePlacementSaver` | `httpScenePlacementSaver.test.ts` (o `PATCH`, o id codificado na rota, a cena como o servidor a confirmou, o 404 como `SceneNotFound` com o id da cena e a resposta inválida como `MalformedResponse`) |
| Estrutura da camada | os testes de `tests/architecture`, entre eles o `sideEffectsOnlyInInfrastructure` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `HttpClient`, `HttpRequest`, `HttpFailure`, `HttpClientConfig`, `Fetcher` | `createHttpClient.test.ts` e `httpScenePlacementSaver.test.ts` | são o contrato e as formas dos dados, sem valor em execução |
| `Exchange`, `HttpOutcome`, `TransportFailure`, `ScenePlacementPayload` | os testes de quem os recebe ou devolve | são formas de dados |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #4 | Nasce a camada: o cliente HTTP (`http/contract` e `http/pipeline`, com os sete passos por etapa), os leitores de JSON (`json`) e o adaptador `httpScenePlacementSaver` de `ScenePlacementSaver`, com a fronteira JSON ⇄ domínio (`scene`). |

## Histórico de mudanças internas

```bash
git log --oneline -- src/infrastructure/
```
