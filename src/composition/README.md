# composition

Raiz de composição: **o único lugar que instancia adaptadores e lê o ambiente**. Importa todas as
outras camadas e as liga: escolhe, uma vez só, qual adaptador implementa cada porta e entrega os casos
de uso prontos. Nenhuma regra mora aqui, e nenhum caso de uso lê o ambiente nem decide qual adaptador
usar. É também a única camada que importa `infrastructure`, e a única que lê `import.meta`; os dois são
verificados por teste (`dependencyRule` e `sideEffectsOnlyInInfrastructure`).

## Propósito

- **`environment/`** — o ambiente de execução. `readEnvironment` é o **único lugar que lê
  `import.meta.env`**: confere o modo (`MODE`) e a URL da API (`VITE_API_URL`) e devolve um
  `Environment`, ou `InvalidEnvironment` (`SFL-VAL-ENV-001`, com o nome da configuração recusada).
  Falhar cedo é a validação: uma URL ausente não deixa a aplicação subir chamando `undefined`. A fonte
  chega por parâmetro (`EnvironmentSource`), e o teste passa a que quiser. O modo vira um
  `EnvironmentName` por uma tabela (`environmentByMode`), e a URL passa por `isApiBaseUrl`, que exige
  `http` ou `https` e uma URL que o navegador interprete. `viteEnv.d.ts` dá tipo ao `import.meta.env`.
- **`buildLogSinks`** — os destinos do log por ambiente, por tabela (`sinksByEnvironment`): no
  desenvolvimento o console recebe `debug` e acima, em produção só `warn` e acima (o `debug` nunca
  chega lá), e nos testes nenhum.
  Mudar de ambiente é mudar a tabela, e um ambiente novo no tipo quebra o build ali.
- **`buildAdapters`** — constrói os adaptadores do ambiente: o `sinkLogRecorder` (com o relógio do
  sistema, os destinos do ambiente e um `sessionId` gerado **uma vez**, igual em toda linha da carga da
  página), o cliente HTTP (com a base da API, o prazo `HTTP_TIMEOUT_MS` de dez segundos, ponto de
  partida a decidir com a medição, e o `Fetcher`), o `httpSceneFetcher`, o `counter` (o `httpSceneCounter`, que conta as cenas de uma produção), os dois gravadores (`placementSaver`, o
  `httpScenePlacementSaver`, e `sceneSaver`, o `httpSceneSaver`), o `sceneCreator` (o
  `httpSceneCreator`), o `productionFetcher` (o `httpProductionFetcher`) e o `randomIdSource`. O
  `Fetcher` chega por parâmetro, para o teste trocar a rede. `browserFetcher` é o `fetch` do navegador,
  chamado por uma função própria, porque o `fetch` chamado como método de outro objeto dá
  `Illegal invocation`.
- **`buildUseCases`** — monta os casos de uso com os adaptadores: cada um recebe só as portas de que
  precisa: o `moveScene` recebe o `placementSaver`, o `updateScene` recebe o `sceneSaver`, e o
  `createScene` recebe o `sceneCreator`, e o `loadProductions` recebe o `productionFetcher`, por
  `latestOnly` com uma chave só: a última busca das produções vence. O resultado é um `UseCases` com
  o `loadProductions`, o `loadScenes`, o `createScene`, o `moveScene` e o `updateScene`, o tipo que a
  apresentação conhecerá. Criar uma cena
  não passa pela fila: o id é novo, e não há outra escrita da mesma cena a ordenar. As escritas de uma cena passam pela **mesma** fila, uma instância criada aqui
  (`serialByKey`, por `serializedBySceneId`, com o id da cena como chave): mover e editar a mesma
  cena rodam uma por vez, e a leitura de uma coluna não espera ninguém. A leitura passa por
  `latestOnly`, com a coluna como chave: se a mesma coluna é pedida de novo antes de a primeira
  resposta chegar, só a mais nova vale, e colunas diferentes não se superam. O sinal do pedido chega
  até o `fetch` (`loadScenes`, `SceneFetcher` e `HttpRequest`), e a requisição velha para de
  esperar.
- **`bootstrap`** — a inicialização: lê o ambiente e, se ele serve, sobe a aplicação com `startApp`:
  constrói os adaptadores, instala a captura global de erros (`error` e `unhandledrejection`, no
  mesmo registrador dos adaptadores) e monta os casos de uso. Entrega `StartedApp`, os casos de uso e o
  registrador. Se o ambiente não serve, devolve `InvalidEnvironment` sem construir nem instalar nada.
- **`AppRoot` e `mountApp`** — a raiz da interface e a partida. `AppRoot` põe o limite de erro, os
  casos de uso e a `App`. `mountApp` chama `bootstrap` uma vez, antes de o React renderizar, e mostra
  `AppRoot`, ou, se o ambiente não serve, a `StartupFailure`. `src/main.tsx` só importa o CSS e chama
  `mountApp` com a janela e o `#root`.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**, sem `index.ts` e
sem `export default`, e nenhum import sobe de pasta.

Saída real de `tree src/composition --noreport`, com um comentário por arquivo. Regenere e cole aqui a
cada PR que mudar a árvore:

```text
src/composition
├── Adapters.ts                               # os adaptadores já construídos
├── AppRoot.tsx                               # o limite de erro, os casos de uso e a App
├── bootstrap.ts                              # lê o ambiente e, se serve, sobe a aplicação
├── browserFetcher.ts                         # o fetch do navegador, chamado por uma função própria
├── buildAdapters.ts                          # registrador, cliente HTTP, gravadores de cena e ids
├── buildLogSinks.ts                          # os destinos do log do ambiente
├── buildUseCases.ts                          # os adaptadores nas portas dos casos de uso
├── environment                               # o ambiente de execução
│   ├── environmentByMode.ts                  # o modo do Vite → o ambiente
│   ├── EnvironmentName.ts                    # development, production ou test
│   ├── EnvironmentSource.ts                  # o ambiente como o Vite o entrega
│   ├── Environment.ts                        # o modo e a base da API, já conferidos
│   ├── parseApiUrl.ts                        # VITE_API_URL: uma URL http ou https
│   ├── parseEnvironmentName.ts               # MODE: um ambiente conhecido
│   ├── readEnvironment.ts                    # o único lugar que lê import.meta.env
│   ├── rule                                  # as regras da configuração
│   │   ├── hasHttpScheme.ts                  # começa com http:// ou https://
│   │   └── isApiBaseUrl.ts                   # uma base de API que o navegador interpreta
│   └── viteEnv.d.ts                          # o tipo do import.meta.env
├── HTTP_TIMEOUT_MS.ts                        # o prazo de cada requisição
├── mountApp.tsx                              # a partida e a raiz do React
├── sinksByEnvironment.ts                     # a tabela de destinos por ambiente
├── startApp.ts                               # adaptadores, captura global de erros e casos de uso
└── StartedApp.ts                             # o que a partida entrega: os casos de uso e o registrador
```

## Exemplo de uso

```ts
// o ponto de entrada chama `mountApp` uma vez, com a janela e o elemento onde a aplicação aparece
mountApp(window, document.querySelector('#root') ?? document.body);

// por dentro, `mountApp` chama `bootstrap` e mostra uma tela ou outra
bootstrap(window).resolve(
  (started) => <AppRoot {...started} />,
  (error) => <StartupFailure message={error.message} />,
);
```

## Dependências externas

Nenhuma. Usa o que o navegador oferece (`fetch`, `URL`) e o que o Vite entrega (`import.meta.env`).

## Testes

Vitest, em `tests/composition/`, espelhando esta pasta, no ambiente `node`. Nada sai pela rede (o
`Fetcher` é um `fetcherFake`, e o `fetch` global é trocado com `vi.stubGlobal`), e o `console` é
espionado com `vi.spyOn`.

### Executar

```bash
pnpm vitest run tests/composition tests/architecture
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige que
toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.

| Peça | Teste que a cobre |
|---|---|
| `environmentByMode`, `parseEnvironmentName` | os dois `*.test.ts` de mesmo nome (os três modos aceitos, e o desconhecido, o vazio, o número e `constructor` recusados com o campo `MODE`) |
| `hasHttpScheme`, `isApiBaseUrl`, `parseApiUrl` | os três `*.test.ts` de mesmo nome (`http` e `https` aceitos, e o ausente, o sem esquema, o `ftp` e a URL que o navegador não interpreta recusados com o campo `VITE_API_URL`) |
| `readEnvironment` | `readEnvironment.test.ts` (o modo e a URL lidos, a URL ausente e o modo desconhecido recusados, e a leitura do `import.meta.env` do teste quando não há fonte) |
| `sinksByEnvironment`, `buildLogSinks` | os dois `*.test.ts` de mesmo nome (um destino no desenvolvimento e em produção e nenhum nos testes, e o que cada um deixa passar no console) |
| `HTTP_TIMEOUT_MS`, `browserFetcher` | os dois `*.test.ts` de mesmo nome (o prazo, e a chamada do `fetch` global com a URL e as opções) |
| `buildAdapters` | `buildAdapters.test.ts` (a gravação do lugar, da edição e da cena nova, a busca de uma página e a contagem de uma produção na base da API do ambiente, ids que não se repetem, o mesmo `sessionId` em toda linha e o carimbo do relógio do sistema) |
| `buildUseCases` | `buildUseCases.test.ts` (o `createScene` montado grava pela porta de criação e só por ela, e não espera o movimento de outra cena; o `moveScene` montado grava e registra, o `updateScene` grava a edição pela porta de edição e não pela de lugar, e o `loadScenes` busca e registra, pelas portas recebidas; com o movimento preso na gravação, a edição da mesma cena espera e a de outra cena segue; o último pedido da mesma coluna vence, e colunas diferentes não se superam) |
| `startApp`, `bootstrap` | os dois `*.test.ts` de mesmo nome (a captura global instalada uma vez por canal na janela recebida, os casos de uso e o registrador entregues; o erro sem montar nem instalar nada com um ambiente inválido, e o ambiente do Vite sem fonte) |
| `AppRoot`, `mountApp` | os dois `*.test.tsx` de mesmo nome (os casos de uso chegam à interface e o quadro os pede; um ambiente válido mostra a aplicação e instala a captura, e um inválido mostra a tela de falha e não instala nada) |
| Estrutura da camada | os testes de `tests/architecture`, entre eles o `sideEffectsOnlyInInfrastructure` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `Adapters`, `StartedApp`, `Environment`, `EnvironmentName`, `EnvironmentSource` | os testes de quem os recebe ou devolve | são formas de dados |
| `viteEnv.d.ts` | `readEnvironment.test.ts` | é só a declaração do tipo do `import.meta.env` |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #6 | Nasce a camada: `readEnvironment` (o modo e a URL da API, conferidos), `buildLogSinks` por tabela, `buildAdapters` (registrador com `sessionId`, cliente HTTP, gravador de cena e ids), `buildUseCases` e `bootstrap`. Ainda não há `AppRoot` nem a captura global de erros: dependem da apresentação. |
| #9 | `buildAdapters` passa a entregar o `httpSceneFetcher` (`fetcher`), e `buildUseCases` monta o `loadScenes` com ele, ao lado do `moveScene`. |
| #10 | `buildAdapters` passa a entregar o `systemInstantSource` (`instants`), e `buildUseCases` o dá ao `moveScene`, que carimba a atualização. |
| #13 | `buildAdapters` passa a entregar dois gravadores: `placementSaver` (era `saver`) e `sceneSaver`, o `httpSceneSaver`; `buildUseCases` monta o `updateScene` com o segundo, e o `UseCases` ganha o `updateScene`. |
| #14 | `buildUseCases` cria **uma** fila (`serialByKey`) e a dá ao `moveScene` e ao `updateScene` por `serializedBySceneId`: as escritas da mesma cena, de qualquer um dos dois, rodam uma por vez. |
| #15 | `buildUseCases` passa o `loadScenes` por `latestOnly`, com a coluna como chave: `UseCases.loadScenes` devolve um `Outcome`, e a leitura superada é descartada. |
| #16 | `buildUseCases` passa o sinal do `latestOnly` ao `loadScenes`, que o leva até o `fetch`: a requisição da leitura superada para de esperar. `sinksByEnvironment` passa a dar ao console do desenvolvimento o mínimo `debug`. |
| #19 | `buildAdapters` passa a entregar o `sceneCreator` (o `httpSceneCreator`), e `buildUseCases` monta o `createScene` com ele; o `UseCases` ganha o `createScene`, que não passa pela fila de escritas. |
| #22 | `buildAdapters` passa a entregar o `productionFetcher` (o `httpProductionFetcher`), e `buildUseCases` monta o `loadProductions` com ele, por `latestOnly`; o `UseCases` ganha o `loadProductions`. |
| #27 | `bootstrap` passa a receber a janela e a devolver `StartedApp` (os casos de uso e o registrador): sobe a aplicação com `startApp`, que instala a captura global de erros. Acrescenta `AppRoot` e `mountApp`, e `src/main.tsx` passa a só chamar `mountApp`. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/composition/
```
