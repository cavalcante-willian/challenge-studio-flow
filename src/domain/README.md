# domain

Camada de domínio: o que o quadro de cenas **é**, sem saber como é mostrado nem de onde vêm os
dados. **Não depende de nenhuma outra camada do projeto**, nem de React, do navegador ou de pacote
nenhum: só da linguagem. Quem usa o domínio (casos de uso, adaptadores, componentes) depende dele, e
nunca o contrário. A regra é verificada por teste, não por convenção: `dependencyRule` lê os
`import` de cada arquivo e falha se aparecer qualquer coisa fora do próprio domínio.

Também não toca em `Date`, `fetch`, `console` ou `localStorage`. Tudo o que vem de fora (o "hoje", a
resposta do servidor) chega como argumento, e por isso cada regra é uma função pura que um teste
exercita sem preparar nada.

## Propósito

Dá ao resto do sistema as coisas que ele não pode inventar sozinho: uma maneira de dizer que uma
operação falhou **sem lançar exceção**, uma maneira de dizer **por que** falhou, o **fluxo** de
etapas da cena, os **carimbos de tempo** sem os defeitos de `Date`, a **ordem** das cenas numa coluna
e o cálculo de **onde uma cena solta fica**. Nenhum código de negócio usa `Date`, `null` para dizer
"não achei", ou um `string` solto onde há um id, uma posição ou um instante.

- **`value`** — o tipo de marca. `Brand<T, B>` acrescenta a um `string` ou `number` uma marca que só
  existe em tempo de compilação, sem custo em execução, e o compilador recusa a troca de um id por
  outro, ou de um `string` solto por um id. A marca não valida nada: quem a aplica é `makeBrand`, o
  único ponto do projeto que usa asserção de tipo para criar um valor de domínio, e só as funções de
  criação (`parse*` e `*Id`) podem importá-lo.
- **`result`** — o resultado de uma operação que pode falhar, como dado. `Result<T, E>` tem uma única
  operação, `resolve`, que pede o que fazer com o valor e com o erro: quem recebe um `Result` só chega
  ao valor passando por ela, e por isso não tem como esquecer a falha. `success` e `failure` são as
  duas variantes. `mapResult` (transforma o valor), `mapError` (transforma o erro), `chainResult`
  (encadeia um passo que também pode falhar) e `chainResultAsync` (o mesmo, para um passo assíncrono)
  são escritos em cima de `resolve`, cada um em seu arquivo, e deixam o outro lado passar sem executar o
  que vem depois. `fromAbsence` é o único ponto do projeto em que `undefined` é inspecionado: converte
  uma consulta que pode não achar nada (`Map.get`) em `Result`, e quem a recebe nunca vê a ausência.
  `collectResults` junta uma lista de resultados num só: a lista dos valores, na mesma ordem, se todos
  tiveram sucesso, ou o primeiro erro. A lista vazia é um sucesso com a lista vazia, e é o que lê uma
  página de cenas.
- **`rule`** — as regras de negócio como função. `Rule<A>` recebe a entrada e diz se ela atende; dar
  nome à regra evita que a mesma condição exista em dois lugares. `allOf` e `anyOf` as compõem, e
  `requireThat` as transforma num passo que devolve a própria entrada ou o erro tipado montado a partir
  dela. É o único ponto do domínio que olha o resultado de uma regra para decidir entre sucesso e falha.
- **`errors`** — o contrato de todo erro. Um erro de domínio é um objeto de dados, e não herda de
  `Error`: viaja como valor dentro de um `Result`. `DomainErrorShape` pede `category`, `kind`, `code`,
  `message` e `fieldErrors`. `ErrorCategory` tem quatro categorias: `not-found` (o recurso não existe
  mais; a interface recarrega os dados), `rule-violation` (a ação foi recusada por uma regra),
  `validation` (o dado não serve; a mensagem aparece junto ao campo) e `integration` (a conversa com o
  servidor falhou; dá para tentar de novo). Cada categoria mora em um subpacote, com a sua forma e a
  sua união.
- **`errors/notFound`** — `SceneNotFound` (`SFL-NEN-SCN-001`): o servidor diz que a cena não existe
  mais. Guarda o id da cena, e a mensagem não o repete.
- **`errors/integration`** — `NetworkFailure` (`SFL-INT-NET-001`: a requisição não chegou ao servidor),
  `UnexpectedStatus` (`SFL-INT-HTP-001`: o servidor respondeu com um status que o cliente não trata;
  guarda o status para o log) e `MalformedResponse` (`SFL-INT-RES-001`: a resposta não tem o formato
  esperado). Nenhuma mensagem traz a causa técnica nem o corpo recebido.
- **`errors/ruleViolation`** — `InvalidTransition` (`SFL-REG-STP-001`: pular etapa, voltar ou sair da
  última; leva a origem e o destino pedidos) e `NoRoomForPosition` (`SFL-REG-POS-001`: não cabe um
  inteiro entre as vizinhas, e a coluna precisa ser renumerada).
- **`errors/validation`** — `InvalidPosition` (`SFL-VAL-POS-001`), `InvalidSceneId` (`SFL-VAL-SCN-001`), `InvalidStepId` (`SFL-VAL-STP-001`) e
  `InvalidInstant` (`SFL-VAL-INS-001`), `InvalidEnvironment` (`SFL-VAL-ENV-001`, com o nome da
  configuração recusada em `fieldErrors`), `InvalidSceneTitle` (`SFL-VAL-TTL-001`),
  `InvalidDescription` (`SFL-VAL-DSC-001`), `InvalidEpisodeNumber` (`SFL-VAL-EPI-001`) e
  `InvalidRecordLocation` (`SFL-VAL-LOC-001`), estes quatro presos ao campo de que falam. Nenhuma mensagem repete o valor recebido. Cada erro tem o tipo e a fábrica
  `<tipo>Error`; o sufixo evita dois arquivos que só diferem na caixa, que não convivem em macOS nem
  em Windows. O código é um literal no formato `SFL-<CATEGORIA>-<ÁREA>-<SEQ>`.
- **`step`** — o fluxo de uma cena, que é da produção: cada produção tem as suas etapas. `Step` é
  `{ id, label, description }`, e `Steps` é a lista não vazia delas; **a ordem da lista é a ordem do
  fluxo**, e não a dos ids. `StepId` é um número, único só dentro da produção, e por isso não leva
  marca: só vale conferido contra a lista. `firstStepOf` dá a primeira etapa, onde toda cena nova
  nasce. `nextStepsOf(steps, id)` devolve a etapa seguinte (zero ou uma), e a última não tem
  nenhuma. `parseStepId(steps, valor)` lê um número vindo de fora como etapa dessa lista, ou
  `InvalidStepId`; `parseStepNumber` confere só o formato (inteiro de 1 em diante), para quem ainda
  não conhece a produção. `canMove(steps, de, para)` responde se uma cena pode ir de uma etapa a
  outra, consultando a lista. `asSteps` entrega a lista como `Steps`, ou nada se ela está vazia, e
  `hasUniqueStepIds` é a regra de ids sem repetição.
- **`time/calendarDate`** — as regras do dia do calendário, que o `Instant` usa para conferir que o dia
  do seu texto existe. Não há mais um tipo `CalendarDate`: nenhuma peça tem uma data sem hora, e o
  único momento do sistema é o `Instant`. `isCalendarDate` confere o formato `AAAA-MM-DD`
  (`2025-6-5` é recusado) e a existência do dia (`2025-02-30` é recusado, `2024-02-29` é aceito). Cada
  exigência é uma regra com nome, e `monthLength` trata só fevereiro como caso à parte. Calcular com o
  `Date` do navegador erraria o dia: `new Date("2025-01-01")` é meia-noite em UTC, e `getDate()`
  devolve 31 em `America/Sao_Paulo`.
- **`time/instant`** — um momento único. `Instant` é o texto ISO-8601 em UTC com milissegundos e o `Z`
  (`2025-06-05T23:23:13.281Z`), com marca: não depende do fuso de quem olha, e com o formato fixo a
  ordem alfabética é a cronológica. `parseInstant` é o único ponto de criação e confere o formato
  (`2025-06-05T23:23:13Z`, sem os milissegundos, é recusado), a existência do dia (reaproveita a regra
  de `isCalendarDate`: `2025-02-30T…` é recusado) e a faixa da hora, do minuto e do segundo (`24:00` é
  recusado). Cada exigência é uma regra com nome. O domínio não usa `Date`: o texto sai do relógio do
  sistema, na borda.
- **`time/ports`** — `InstantSource`, a porta de quem diz que momento é este: uma operação, `now()`. O
  domínio não lê o relógio, e quem precisa do instante atual o pede a esta porta; no teste, um instante
  fixo. É uma das duas operações do relógio previstas: a outra, o dia de hoje (`TodaySource`), e o
  `Clock` que as compõe só nascem com quem as use.
- **`scene`** — a cena. `Scene` é imutável e guarda o que a pessoa vê e edita (`title`, `description`,
  `episode` e `recordLocation`) e o que o quadro precisa para ordená-la (`id`, `step` e `position`),
  a produção a que pertence (`productionId`, dada na criação e fixa) e os dois carimbos de tempo (`createdAt` e `updatedAt`): mudar a etapa ou a posição devolve outra
  cena. **Não tem uma data de gravação editável**: o `recordDate` do código inicial era a marcação
  da criação deixada aberta à edição, e quem a escolhe pode mentir sobre ela. Quem a substitui é o
  `createdAt`, do sistema. **Não guarda o `columnId`** que o servidor devolve: a coluna é a etapa, e nos
  dados de partida as duas divergem em 95 das 100 cenas. Nem o `version`, que o código inicial gravava
  com `Math.random()`. `SceneId` tem marca, e `parseSceneId` é o único ponto de criação: recusa o texto
  vazio ou só de espaços com `InvalidSceneId`. `placeScene` é a única forma de mudar o lugar de uma
  cena, e só aceita ficar na mesma etapa (reordenar) ou avançar para a seguinte, devolvendo
  `InvalidTransition` no resto. Mover é uma atualização: `placeScene` recebe o instante e o grava em
  `updatedAt`, sem tocar o `createdAt`.
- **`scene/draft`** — a cena ainda não gravada. `NewScene` é só o que a pessoa escreve ao criá-la
  (título, descrição, episódio e local), já como valores do domínio; não tem `id`, etapa, posição nem
  carimbos. `sceneFromDraft` é a única forma de criar uma cena: dá ao rascunho a produção, o `id` e a
  `position` que vieram de fora, a etapa da coluna em que ela nasce (a primeira da produção) e os dois carimbos, que são o mesmo instante,
  porque criar é a primeira atualização. `NewSceneInput` é o que o formulário de criação entrega, um
  texto por campo, e `readNewScene` é o ponto único que o lê: chama o `parse*` de cada campo e
  devolve a `NewScene` com valores do domínio, ou `ValidationFailed` com os erros de **todos** os
  campos recusados. O título e o episódio são obrigatórios; a descrição e o local podem ser vazios.
- **`scene/edit`** — a edição dos campos de uma cena. `SceneChanges` é o que uma edição muda: só
  título, descrição, episódio e local, e só os que a pessoa mudou. Um campo ausente não é tocado, e
  `undefined` não é um valor (`exactOptionalPropertyTypes`, ligado no `tsconfig`). Não há `id`, etapa,
  posição nem carimbos: o lugar muda por `placeScene`, e os carimbos são do sistema. `editScene` é a
  única forma de editar: devolve a cena com os campos novos e o `updatedAt` com o instante dado, sem
  tocar o `createdAt`, o lugar nem a identidade, e sem alterar a cena recebida. `hasChanges` diz se a
  edição muda algum campo, porque uma edição vazia não tem o que gravar nem o que carimbar, e
  `changedFieldNames` diz os **nomes** dos campos (em ordem alfabética), que é tudo o que um log pode
  dizer de uma edição. `SceneChangesInput` é o que o formulário de edição entrega, um texto só para
  os campos que a pessoa mudou, e `readSceneChanges` o lê: valida **só os campos que vieram**, todos
  de uma vez, e devolve a edição com valores do domínio ou `ValidationFailed`. Um campo ausente não
  é lido nem recusado, e o texto vazio de um campo que veio é lido como qualquer outro: apagar a
  descrição é uma edição.
- **`validation`** — a leitura de um formulário sem parar no primeiro erro. `bothValid` junta duas
  validações: se as duas valem, traz os dois valores; se uma falha, ou as duas, o erro traz os
  `fieldErrors` de todas as que falharam, e juntar o resultado com outro continua valendo, porque
  os erros se somam. `mergeFieldErrors` junta dois conjuntos de erros de campo (`FieldErrors`),
  as mensagens do mesmo campo na ordem em que chegam. `readOptionalField` lê um campo que pode não
  ter vindo: ausente, o resultado não tem chave (`NoField`); presente, passa pelo `parse*`.
- **`scene/stamp`** — os carimbos de tempo de uma cena. `createdAt` é o momento da criação, gravado
  uma vez e nunca alterado; `updatedAt` é o da última atualização, novo a cada alteração. **São do
  sistema:** nenhum formulário os carrega, e nenhuma operação aceita um valor de fora. Uma data de
  criação que se pode editar não serve de registro histórico. `Stamp` é um Null Object, como a data de
  gravação: `recordedStamp` guarda um instante, e `unrecordedStamp` é a cena nunca carimbada, como as
  dos dados de partida, que não têm os dois campos. Em vez de inventar uma data de criação, o carimbo
  ausente tem o texto vazio. `parseStamp` lê o texto de fora: o vazio é a cena nunca carimbada, e
  qualquer outro texto precisa ser um instante (`InvalidInstant`), sem tirar espaços.
- **`scene/title`, `scene/description`, `scene/location`** — os três textos da cena. Cada um tem o tipo
  com marca (`SceneTitle`, `SceneDescription`, `RecordLocation`), o limite em constante nomeada
  (`SCENE_TITLE_MAX_LENGTH`, 80; `DESCRIPTION_MAX_LENGTH`, 500; `RECORD_LOCATION_MAX_LENGTH`, 80,
  pontos de partida: os dados de partida chegam a 17, 46 e 19) e um único ponto de criação
  (`parseSceneTitle`, `parseSceneDescription`, `parseRecordLocation`). A leitura tira os espaços das
  pontas **uma vez**, para `"  Cena  "` e `"Cena"` serem o mesmo título, e recusa o que a regra não
  admite sem limpar nada do meio: texto longo demais ou com caractere de controle. O título é
  obrigatório, e a descrição e o local são opcionais (o texto vazio vale). A descrição é de várias
  linhas e aceita a quebra de linha; os outros dois, de uma linha só, não aceitam nenhum controle.
- **`scene/episode`** — `EpisodeNumber`, um inteiro positivo com marca. O servidor o guarda como texto
  (`"1"`), e `parseEpisodeNumber` o converte uma vez: recusa o vazio, o zero, o fracionário, o com zero à
  esquerda e o de mais de nove algarismos, com `InvalidEpisodeNumber`.
- **`text/rule`** — as regras de texto que os campos compartilham: `hasNoControlCharacters`,
  `hasNoControlExceptNewline` e `isAtMostLength`, que conta caracteres e não unidades de
  UTF-16 (um emoji vale um).
- **`scene/position`** — a ordem de uma cena na coluna. `Position` é um inteiro seguro e não negativo
  que só serve para comparar. **Não é índice**: as posições têm espaço entre si (`POSITION_STEP`,
  1024), de modo que soltar uma cena entre duas vizinhas grava uma posição só, o ponto médio. O servidor
  não tem transação, e reescrever todas as cenas seguintes deixaria a coluna inconsistente se uma das
  escritas falhasse. `gapAtSlot` calcula o vão de um encaixe da coluna, e `positionBetween` devolve o
  ponto médio, arredondado para baixo, ou `NoRoomForPosition` quando não cabe um inteiro.
- **`scene/order`** — `compareScenes` ordena pela posição e desempata pelo id, comparando o id como
  texto e não pelo idioma de quem compara. `isBefore` responde se uma cena vem antes de outra.
- **`scene/rule`** — as regras da cena. `isSameStep`, `isImmediateNextStep` e `isAllowedMove` decidem
  o movimento, sempre contra a lista de etapas da produção que o pedido leva (B1: só a etapa
  seguinte nela), e `requireValidMove` o transforma no passo que o movimento atravessa antes de qualquer
  gravação. Não há regra sobre a data: a cena não tem uma data que alguém escolha, e por isso o B4
  ("não selecionar uma data de gravação no passado") se cumpre por construção.
- **`board`** — o quadro. `Column` é a etapa com as suas cenas, já na ordem da coluna, e `placement/`
  calcula onde a cena solta fica. `DropTarget` é a interface de um alvo: `columnDropTarget` manda a
  cena para o fim da coluna, e `sceneDropTarget` a faz ocupar o lugar de outra (subindo ou vindo de
  outra coluna, entra antes; descendo, depois). Os dois reduzem a mesma operação, `placeInSlot`, e quem
  chama não precisa escolher entre eles com um `if`. `endOfColumn` dá a posição do fim da coluna, a da
  última cena mais o espaçamento (o primeiro espaçamento numa coluna vazia), para a cena que nasce:
  vale para as cenas que a coluna traz, e uma que o servidor tem e a coluna não carregou pode ficar
  depois dela.

  `Board` é o quadro: uma coluna para cada etapa da produção (`Record<StepId, Column>`), mesmo vazia.
  `emptyBoardOf(steps)` é o quadro antes de qualquer carga, e `columnOf(board, etapa)` lê uma coluna: se
  o quadro não tem a etapa, devolve uma coluna vazia dela, em vez de `undefined` (assim uma cena em
  etapa que a produção não tem simplesmente não aparece). `mapColumns` é o
  único lugar que monta um quadro a partir de outro. `replaceColumn`, `removeScene`, `insertScene` (na
  ordem de sempre, posição e depois id) e `moveSceneTo` o transformam sem alterar o recebido, e
  `findScene` diz a cena carregada, ou `undefined`. Mover uma cena que não está carregada não muda o
  quadro.

  `board/state` é o estado que a tela mostra: `BoardState` guarda o que o servidor **confirmou** e os
  movimentos **pendentes** (`PendingMove`, ligado a uma `OperationId`), e `displayedBoard` é o
  confirmado com os pendentes por cima, na ordem em que a pessoa os fez, de modo que dois movimentos
  da mesma cena se compõem. As transições são uma função por ação: `moveStarted` põe o movimento no
  fim dos pendentes; `moveConfirmed` o tira e põe no confirmado a cena **como o servidor a devolveu**;
  `moveFailed` tira o movimento e os que a **mesma** cena fez depois, e nunca os de outras cenas, em
  vez de restaurar um retrato do quadro, que desfaria também o que não falhou; `columnLoaded` troca a
  coluna confirmada de uma etapa, e os pendentes seguem por cima; `scenesLoaded` junta ao confirmado
  as cenas de uma página que chegou (o "carregar mais"), com `addScenes`, que põe cada cena na coluna
  da sua etapa e troca a que o quadro já tinha, para nenhuma aparecer duas vezes. `isPendingScene` diz se a cena tem
  um movimento ainda não confirmado, para a tela marcá-la. Só mover e reordenar são mostrados antes
  da confirmação: criar e editar esperam por ela.
- **`production`** — a produção que a pessoa escolhe para abrir o quadro. `Production` tem o `id`
  (`ProductionId`, que não se confunde com o id de uma cena), o `name`, a `description` e as `steps`
  (as etapas dela, em ordem de fluxo; o `author` que o servidor guarda não é do domínio): só se lê do
  servidor, e por isso o nome e a descrição são o texto que ele devolve, sem regra de entrada
  própria, e a descrição, quando falta, é o texto vazio. `parseProductionId` é o único ponto de
  criação de `ProductionId` e recusa o texto vazio (`InvalidProductionId`, `SFL-VAL-PRD-001`). A regra
  `isNonBlankText`, que o id de cena também usa, mora em `text/rule`, com as outras regras de texto
  que mais de um campo compartilha.
- **`ports`** — os contratos que o domínio exige do mundo de fora; a infraestrutura os implementa, e a
  dependência aponta sempre para o domínio. Cada operação é um papel em seu arquivo.
  `ProductionFetcher` busca **todas** as produções: recebe o `ActionId` e o `AbortSignal` de quem
  pediu, e devolve a lista como o servidor a entregou, na ordem dele, ou uma `ProductionGatewayError`,
  que é só de integração, porque uma listagem não tem recurso que possa sumir.
  `ScenePlacementSaver` grava o lugar de uma cena (a etapa e a posição) e o carimbo da atualização, e
  mais nada: o carimbo de criação nunca é reenviado. Mover para outra etapa e reordenar na coluna são
  a mesma escrita. Recebe o `ActionId` do gesto, e o adaptador devolve a cena
  como o servidor a confirmou ou uma `SceneGatewayError` (`SceneNotFound` ou um erro de integração), e
  nunca lança. `SceneFetcher` busca **uma página** de cenas de uma coluna: recebe a consulta
  (`ScenePageQuery`), o `ActionId` e o `AbortSignal` de quem pediu, e devolve a página (`ScenePage`)
  como o servidor a entregou, já na ordem da coluna, ou uma `SceneGatewayError`. Quando o sinal é
  abortado, o adaptador para de esperar a resposta, e quem cancelou descarta o resultado. A
  paginação é do servidor, e o adaptador nunca busca a lista inteira para cortar na memória. Ler não
  muda nada, e por isso repetir a busca, e cancelá-la, é seguro. `SceneCounter` é outra porta, porque
  muda por outro motivo: conta as cenas de uma produção, em todas as etapas, e devolve só o
  `TotalCount`, com o mesmo trato de `SceneFetcher` para o `ActionId`, o sinal e as falhas.
  `SceneSaver` grava a edição dos campos de uma cena: recebe a cena já editada, o que a edição muda
  (`SceneChanges`) e o `ActionId`, e o adaptador envia só esses campos e o carimbo da atualização, e
  devolve a cena como o servidor a confirmou ou uma `SceneGatewayError`. Nunca reenvia o lugar nem o
  carimbo de criação. `SceneCreator` grava uma cena nova: recebe a cena inteira, com o `id` que quem
  chama gerou antes (criar não é idempotente, e o id fixo torna detectável repetir um pedido
  perdido) e o `ActionId`, e devolve a cena como o servidor a confirmou ou uma `SceneGatewayError`.
  `IdSource` gera identificadores: o domínio não sorteia nada.
- **`page`** — o vocabulário da paginação. `PageNumber` é a página, a partir de 1; `PageSize` é quantos
  itens cabem nela, de 1 até `MAX_PAGE_SIZE` (100); e `TotalCount` é quantos itens a lista inteira tem,
  inclusive zero. Cada um tem marca e um único ponto de criação (`parsePageNumber`, `parsePageSize` e
  `parseTotalCount`). Um tamanho acima do teto é erro de quem pede (`InvalidPageSize`), recusado antes
  de ser enviado, e não um corte em silêncio. `DEFAULT_PAGE_SIZE` (20) é o tamanho de quem não escolheu
  um: o cliente sempre envia o limite, para nunca depender do padrão do servidor, que é outro.
  `hasMorePages` diz se as páginas já carregadas, de `DEFAULT_PAGE_SIZE` itens cada uma, ainda não
  cobrem o total que o servidor contou: é o que decide se a coluna oferece "carregar mais".
- **`number/rule`** — `isNonNegativeSafeInteger`, a regra que `parseTotalCount` usa.
- **`scene/page`** — `ScenePageQuery` (a produção, a coluna, a página e o tamanho) e `ScenePage` (as
  cenas da página, na ordem da coluna, e o total da coluna). O total vem do servidor, e por isso o
  contador da coluna não precisa carregar os itens. `pageQueryOf` monta a consulta de uma página de
  uma coluna de uma produção, com o tamanho de página do projeto, e devolve `InvalidPageNumber` para uma página que não existe.
- **`match`** — o despacho por tabela sobre uma união discriminada. `Handlers` exige uma entrada por
  `kind`, e `matchKind` chama a do `kind` do valor: esquecer uma variante não compila, e uma variante
  nova quebra todo lugar que consome a união. É a única função do projeto com asserção de tipo para
  despachar, porque o TypeScript não correlaciona `value.kind` com a entrada da tabela.
- **`action`** — o gesto da pessoa. `ActionId` é o identificador de um gesto (mover uma cena, salvar um
  formulário), gerado no começo do caso de uso por `newActionId`, a partir de `IdSource`, e passado
  adiante como parâmetro: no navegador não há contexto que o carregue sozinho. Aparece em todos os
  eventos do gesto e segue para o servidor no cabeçalho `X-Request-Id`. Mora no domínio porque a porta
  de gravação o recebe.
- **`log`** — o vocabulário de log, sem `console` e sem biblioteca. `LogRecorder` tem uma única operação,
  `record`, que um adaptador ou um fake implementa. O evento é um nome estável (`scene.moved`), e os
  dados vão em `LogField` nomeados (`logFieldOf`), nunca dentro de uma frase. `logAt` registra no nível
  dado, e `logLevelOf` escreve como tabela o nível de cada categoria de erro: uma recusa de regra é
  `info`, uma cena que sumiu é `warn`, uma falha do servidor é `error`, e um pedido superado, que é
  só um detalhe para quem desenvolve, é `debug`. `critical` é o nível do que ninguém previu, e só a última rede o emite; `errorFieldsOf`
  transforma o que foi lançado nos campos do evento (o nome, a mensagem e a pilha de um `Error`, ou o
  valor, para o resto). `LogLevel` tem só os níveis que alguém emite hoje. `logLevelRank` dá a cada nível um número, da menor gravidade para a maior, e
  `isAtLeastLevel` diz se um nível é tão grave quanto um mínimo: é o que permite a um destino do log
  deixar passar só o que vale a partir de um nível.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**. Não há `index.ts`
nem `export default`, e nenhum import sobe de pasta: usa-se `@/domain/...`. A razão de mudar é
cirúrgica, e o motivo é de equipe: se duas operações moram no mesmo arquivo, duas pessoas mexendo ao
mesmo tempo disputam o mesmo estado dele. Tipo e interface são `PascalCase.ts`, função é
`camelCase.ts`, constante é `UPPER_SNAKE.ts`. Uma operação é uma função escrita em cima da operação-base
do tipo (`resolve`, no `Result`), e a única declaração que não é exportada é o símbolo de `Brand.ts`.
Dois nomes que só diferem na caixa não podem existir na mesma pasta, e por isso a fábrica de um erro
leva o sufixo `Error`.

Saída real de `tree src/domain --noreport`, com um comentário por arquivo. Regenere e cole aqui a cada
PR que mudar a árvore:

```text
src/domain
├── action                                    # o gesto da pessoa
│   ├── ActionId.ts                           # o identificador de um gesto, com marca
│   └── newActionId.ts                        # a única forma de criar um, pela porta IdSource
├── board                                     # o quadro
│   ├── addScenes.ts                          # as cenas de uma página, cada uma na coluna da sua etapa
│   ├── Board.ts                              # uma coluna por etapa: Record<StepId, Column>
│   ├── Column.ts                             # a etapa e as suas cenas, na ordem da coluna
│   ├── columnOf.ts                           # a coluna de uma etapa, vazia se o quadro não a tem
│   ├── emptyBoardOf.ts                       # o quadro das etapas da produção antes de qualquer carga
│   ├── findScene.ts                          # a cena carregada de um id, ou undefined
│   ├── insertScene.ts                        # a cena na coluna da etapa dela, na ordem de sempre
│   ├── mapColumns.ts                         # o único lugar que monta um quadro a partir de outro
│   ├── moveSceneTo.ts                        # a cena no lugar dado, só para a tela mostrar
│   ├── removeScene.ts                        # o quadro sem a cena, em qualquer coluna
│   ├── replaceColumn.ts                      # a coluna de uma etapa trocada por outra
│   ├── state                                 # o que a tela mostra: confirmado e pendentes
│   │   ├── BoardState.ts                     # o confirmado e os movimentos pendentes
│   │   ├── columnLoaded.ts                   # uma coluna chegou do servidor: vira o confirmado
│   │   ├── displayedBoard.ts                 # o confirmado com os pendentes por cima
│   │   ├── emptyBoardStateOf.ts              # o estado das etapas da produção antes de qualquer carga
│   │   ├── isPendingScene.ts                 # a cena tem um movimento ainda não confirmado?
│   │   ├── moveConfirmed.ts                  # o servidor confirmou: a cena como ele a devolveu
│   │   ├── moveFailed.ts                     # falhou: tira o movimento e os seguintes da mesma cena
│   │   ├── moveStarted.ts                    # a pessoa fez um movimento: entra nos pendentes
│   │   ├── newOperationId.ts                 # a única forma de criar um OperationId
│   │   ├── OperationId.ts                    # o identificador de uma operação pendente, com marca
│   │   ├── PendingMove.ts                    # um movimento ainda não confirmado
│   │   └── scenesLoaded.ts                   # uma página chegou: as cenas se juntam ao confirmado
│   └── placement                             # onde a cena solta fica
│       ├── columnDropTarget.ts               # soltar sobre a coluna: vai para o fim dela
│       ├── DropTarget.ts                     # interface: cada alvo calcula o lugar da cena
│       ├── endOfColumn.ts                    # a posição do fim da coluna, para a cena que nasce
│       ├── isMovingDownWithin.ts             # a cena está na coluna, acima do destino
│       ├── othersInColumn.ts                 # as cenas da coluna sem a movida
│       ├── placeInSlot.ts                    # o lugar da cena num encaixe da coluna
│       ├── Placement.ts                      # a etapa e a posição de destino
│       ├── sceneDropTarget.ts                # soltar sobre outra cena: ocupa o lugar dela
│       └── slotNextTo.ts                     # o encaixe de quem foi solto sobre uma cena
├── errors                                    # o contrato dos erros e as categorias
│   ├── DomainErrorShape.ts                   # category, kind, code, message e fieldErrors
│   ├── DomainError.ts                        # a união de todos os erros
│   ├── ErrorCategory.ts                      # not-found | rule-violation | validation | integration
│   ├── integration                           # a conversa com o servidor falhou
│   │   ├── IntegrationErrorShape.ts          # fixa a categoria integration
│   │   ├── IntegrationError.ts               # a união da categoria
│   │   ├── malformedResponseError.ts         # fábrica de MalformedResponse
│   │   ├── MalformedResponse.ts              # SFL-INT-RES-001: resposta fora do formato
│   │   ├── networkFailureError.ts            # fábrica de NetworkFailure
│   │   ├── NetworkFailure.ts                 # SFL-INT-NET-001: a requisição não chegou
│   │   ├── unexpectedStatusError.ts          # fábrica de UnexpectedStatus
│   │   └── UnexpectedStatus.ts               # SFL-INT-HTP-001: status que o cliente não trata
│   ├── notFound                              # o recurso não existe mais
│   │   ├── NotFoundErrorShape.ts             # fixa a categoria not-found
│   │   ├── NotFoundError.ts                  # a união da categoria
│   │   ├── sceneNotFoundError.ts             # fábrica de SceneNotFound
│   │   └── SceneNotFound.ts                  # SFL-NEN-SCN-001: a cena não existe mais
│   ├── ruleViolation                         # a ação recusada por uma regra
│   │   ├── invalidTransitionError.ts         # fábrica de InvalidTransition
│   │   ├── InvalidTransition.ts              # SFL-REG-STP-001: pular, voltar ou sair da última
│   │   ├── noRoomForPositionError.ts         # fábrica de NoRoomForPosition
│   │   ├── NoRoomForPosition.ts              # SFL-REG-POS-001: sem inteiro entre as vizinhas
│   │   ├── RuleViolationErrorShape.ts        # fixa a categoria rule-violation
│   │   └── RuleViolationError.ts             # a união da categoria
│   └── validation                            # o dado informado não serve
│       ├── invalidDescriptionError.ts        # fábrica de InvalidDescription
│       ├── InvalidDescription.ts             # SFL-VAL-DSC-001: a descrição não serve
│       ├── invalidEnvironmentError.ts        # fábrica de InvalidEnvironment
│       ├── InvalidEnvironment.ts             # SFL-VAL-ENV-001: a configuração do ambiente não serve
│       ├── invalidEpisodeNumberError.ts      # fábrica de InvalidEpisodeNumber
│       ├── InvalidEpisodeNumber.ts           # SFL-VAL-EPI-001: não é um inteiro positivo
│       ├── invalidInstantError.ts            # fábrica de InvalidInstant
│       ├── InvalidInstant.ts                 # SFL-VAL-INS-001: não é um instante
│       ├── invalidPageNumberError.ts         # fábrica de InvalidPageNumber
│       ├── InvalidPageNumber.ts              # SFL-VAL-PAG-001: não é uma página a partir de 1
│       ├── invalidPageSizeError.ts           # fábrica de InvalidPageSize
│       ├── InvalidPageSize.ts                # SFL-VAL-PAG-002: tamanho fora de 1 até o teto
│       ├── invalidPositionError.ts           # fábrica de InvalidPosition
│       ├── InvalidPosition.ts                # SFL-VAL-POS-001: não é uma posição
│       ├── invalidProductionIdError.ts       # fábrica de InvalidProductionId
│       ├── InvalidProductionId.ts            # SFL-VAL-PRD-001: não é um id de produção
│       ├── invalidRecordLocationError.ts     # fábrica de InvalidRecordLocation
│       ├── InvalidRecordLocation.ts          # SFL-VAL-LOC-001: o local não serve
│       ├── invalidSceneIdError.ts            # fábrica de InvalidSceneId
│       ├── InvalidSceneId.ts                 # SFL-VAL-SCN-001: não é um id de cena
│       ├── invalidSceneTitleError.ts         # fábrica de InvalidSceneTitle
│       ├── InvalidSceneTitle.ts              # SFL-VAL-TTL-001: o título não serve
│       ├── invalidStepIdError.ts             # fábrica de InvalidStepId
│       ├── InvalidStepId.ts                  # SFL-VAL-STP-001: não é uma etapa do fluxo
│       ├── invalidTotalCountError.ts         # fábrica de InvalidTotalCount
│       ├── InvalidTotalCount.ts              # SFL-VAL-PAG-003: não é um total de itens
│       ├── validationFailedError.ts          # fábrica de ValidationFailed: junta os fieldErrors de vários erros
│       ├── ValidationFailed.ts               # SFL-VAL-FRM-001: um ou mais campos do formulário não servem
│       ├── ValidationErrorShape.ts           # fixa a categoria validation
│       └── ValidationError.ts                # a união da categoria
├── log                                       # o vocabulário de log
│   ├── isAtLeastLevel.ts                     # o nível é tão grave quanto o mínimo, ou mais
│   ├── errorFieldsOf.ts                      # o que foi lançado → os campos do evento
│   ├── logAt.ts                              # registrar um evento no nível dado
│   ├── logFieldOf.ts                         # o campo nomeado de um evento
│   ├── LogField.ts                           # um dado do evento: nome e valor
│   ├── logLevelOf.ts                         # categoria do erro → nível, como tabela
│   ├── logLevelRank.ts                       # a gravidade de cada nível, como número
│   ├── LogLevel.ts                           # debug | info | warn | error | critical
│   └── LogRecorder.ts                        # a única operação que um adaptador implementa
├── match                                     # o despacho por tabela sobre uniões
│   ├── Handlers.ts                           # uma entrada obrigatória por kind da união
│   └── matchKind.ts                          # chama a entrada do kind do valor
├── number                                    # número
│   └── rule                                  # regras de número
│       └── isNonNegativeSafeInteger.ts       # inteiro seguro e não negativo
├── page                                      # a paginação
│   ├── DEFAULT_PAGE_SIZE.ts                  # 20: o tamanho de quem não escolheu um
│   ├── MAX_PAGE_SIZE.ts                      # 100: o teto do tamanho de página
│   ├── PageNumber.ts                         # a página, a partir de 1, com marca
│   ├── PageSize.ts                           # quantos itens cabem na página, com marca
│   ├── parsePageNumber.ts                    # o único ponto de criação de PageNumber
│   ├── parsePageSize.ts                      # o único ponto de criação de PageSize
│   ├── parseTotalCount.ts                    # o único ponto de criação de TotalCount
│   ├── rule                                  # regras da paginação
│   │   ├── hasMorePages.ts                   # as páginas carregadas não cobrem o total ainda
│   │   ├── isPageNumber.ts                   # inteiro seguro a partir de 1
│   │   └── isPageSize.ts                     # inteiro de 1 até MAX_PAGE_SIZE
│   └── TotalCount.ts                         # quantos itens a lista inteira tem, com marca
├── ports                                     # contratos que o domínio exige do mundo de fora
│   ├── IdSource.ts                           # gerar identificadores
│   ├── ProductionFetcher.ts                  # buscar as produções, com o sinal de cancelamento
│   ├── ProductionGatewayError.ts             # as falhas de integração de uma leitura de produções
│   ├── SceneCreator.ts                       # gravar uma cena nova
│   ├── SceneFetcher.ts                       # buscar uma página de cenas de uma coluna
│   ├── SceneGatewayError.ts                  # SceneNotFound | erro de integração
│   ├── ScenePlacementSaver.ts                # gravar a etapa, a posição e o carimbo de uma cena
│   └── SceneSaver.ts                         # gravar a edição dos campos de uma cena
├── README.md                                 # este arquivo
├── production                                # a produção que a pessoa escolhe para abrir o quadro
│   ├── id                                    # a identidade da produção
│   │   ├── parseProductionId.ts              # o único ponto de criação de ProductionId
│   │   └── ProductionId.ts                   # tipo de marca do id
│   └── Production.ts                         # id, nome, descrição e etapas: só se lê do servidor
├── result                                    # o resultado de quem pode falhar
│   ├── chainResultAsync.ts                   # encadear um passo assíncrono que pode falhar
│   ├── chainResult.ts                        # encadear um passo que também pode falhar
│   ├── collectResults.ts                     # juntar uma lista de resultados num só
│   ├── failure.ts                            # variante de falha: só resolve
│   ├── fromAbsence.ts                        # a ausência de uma consulta vira erro tipado
│   ├── mapError.ts                           # transformar o erro, sem tocar o sucesso
│   ├── mapResult.ts                          # transformar o valor, sem poder falhar
│   ├── Result.ts                             # a interface, com a operação resolve
│   └── success.ts                            # variante de sucesso: só resolve
├── rule                                      # regras de negócio como função
│   ├── allOf.ts                              # atendida quando todas as regras são
│   ├── anyOf.ts                              # atendida quando ao menos uma é
│   ├── requireThat.ts                        # a regra vira passo: a entrada ou o erro
│   └── Rule.ts                               # função pura: a entrada atende a regra?
├── scene                                     # a cena
│   ├── description                           # a descrição da cena
│   │   ├── DESCRIPTION_MAX_LENGTH.ts         # 500: o maior texto da descrição
│   │   ├── parseSceneDescription.ts          # o único ponto de criação de SceneDescription
│   │   ├── rule                              # regras da descrição
│   │   │   └── isSceneDescription.ts         # cabe no limite e só tem a quebra de linha como controle
│   │   └── SceneDescription.ts               # texto de várias linhas, com marca
│   ├── draft                                 # a cena ainda não gravada
│   │   ├── NewScene.ts                       # o que a pessoa escreve ao criar: sem id, lugar nem carimbos
│   │   ├── NewSceneInput.ts                  # o que o formulário de criação entrega: um texto por campo
│   │   ├── readNewScene.ts                   # o ponto único de leitura do formulário: todos os erros de uma vez
│   │   └── sceneFromDraft.ts                 # a única forma de criar: id, posição, primeira etapa e carimbos
│   ├── edit                                  # a edição dos campos de uma cena
│   │   ├── changedFieldNames.ts              # os nomes dos campos que a edição muda
│   │   ├── editScene.ts                      # a única forma de editar: os campos e o updatedAt
│   │   ├── readSceneChanges.ts               # o ponto único de leitura do formulário de edição
│   │   ├── rule                              # regras da edição
│   │   │   └── hasChanges.ts                 # a edição muda algum campo
│   │   ├── SceneChanges.ts                   # o que uma edição muda: só os campos editados
│   │   └── SceneChangesInput.ts              # o que o formulário de edição entrega: só os campos mudados
│   ├── episode                               # o episódio da cena
│   │   ├── EpisodeNumber.ts                  # inteiro positivo, com marca
│   │   ├── parseEpisodeNumber.ts             # o único ponto de criação: o texto do servidor vira número
│   │   └── rule                              # regras do episódio
│   │       └── isPositiveIntegerText.ts      # inteiro positivo em decimal, de até nove algarismos
│   ├── id                                    # a identidade da cena
│   │   ├── parseSceneId.ts                   # o único ponto de criação de SceneId
│   │   └── SceneId.ts                        # tipo de marca do id
│   ├── location                              # o local de gravação da cena
│   │   ├── parseRecordLocation.ts            # o único ponto de criação de RecordLocation
│   │   ├── RECORD_LOCATION_MAX_LENGTH.ts     # 80: o maior texto do local
│   │   ├── RecordLocation.ts                 # texto de uma linha, com marca
│   │   └── rule                              # regras do local
│   │       └── isRecordLocation.ts           # cabe no limite e não tem caractere de controle
│   ├── order                                 # a ordem das cenas na coluna
│   │   ├── compareScenes.ts                  # posição, depois id como texto
│   │   └── isBefore.ts                       # uma cena vem antes de outra
│   ├── page                                  # a página de cenas de uma coluna
│   │   ├── pageQueryOf.ts                    # a consulta de uma página, com o tamanho do projeto
│   │   ├── ScenePageQuery.ts                 # a coluna, a página e o tamanho
│   │   └── ScenePage.ts                      # as cenas da página e o total da coluna
│   ├── placeScene.ts                         # a única forma de mudar etapa ou posição, e carimbar
│   ├── position                              # a posição na coluna
│   │   ├── gapAtSlot.ts                      # o vão de um encaixe da coluna
│   │   ├── parsePosition.ts                  # o único ponto de criação de Position
│   │   ├── positionBetween.ts                # o ponto médio do vão, ou NoRoomForPosition
│   │   ├── PositionError.ts                  # NoRoomForPosition | InvalidPosition
│   │   ├── PositionGap.ts                    # os limites de baixo e de cima do vão
│   │   ├── POSITION_STEP.ts                  # 1024: o espaço entre posições vizinhas
│   │   ├── Position.ts                       # inteiro seguro e não negativo, com marca
│   │   └── rule                              # regras da posição
│   │       ├── hasRoomBetween.ts             # cabe um inteiro entre os limites
│   │       └── isValidPosition.ts            # inteiro seguro e não negativo
│   ├── rule                                  # regras da cena
│   │   ├── isAllowedMove.ts                  # ficar na mesma etapa ou avançar uma
│   │   ├── isImmediateNextStep.ts            # o destino é a etapa seguinte
│   │   ├── isSameStep.ts                     # o destino é a própria etapa
│   │   ├── MoveRequest.ts                    # as etapas da produção, e de que etapa a cena sai e para qual vai
│   │   └── requireValidMove.ts               # o pedido ou InvalidTransition
│   ├── Scene.ts                              # o que a pessoa vê e edita, o que ordena e os carimbos
│   ├── stamp                                 # os carimbos de tempo, que são do sistema
│   │   ├── parseStamp.ts                     # o texto vazio é a cena nunca carimbada
│   │   ├── recordedStamp.ts                  # o carimbo de um momento que o sistema registrou
│   │   ├── Stamp.ts                          # interface: asText
│   │   └── unrecordedStamp.ts                # Null Object: a cena nunca carimbada
│   └── title                                 # o título da cena
│       ├── parseSceneTitle.ts                # o único ponto de criação de SceneTitle
│       ├── rule                              # regras do título
│       │   └── isSceneTitle.ts               # não vazio, no limite e sem caractere de controle
│       ├── SCENE_TITLE_MAX_LENGTH.ts         # 80: o maior título
│       └── SceneTitle.ts                     # texto de uma linha, com marca
├── step                                      # as etapas do fluxo
│   ├── asSteps.ts                            # uma lista como `Steps`, ou nada se vazia
│   ├── canMove.ts                            # pode ir de uma etapa a outra da lista?
│   ├── firstStepOf.ts                        # a primeira etapa: onde toda cena nova nasce
│   ├── nextStepsOf.ts                        # a etapa seguinte na lista, zero ou uma
│   ├── parseStepId.ts                        # um número de fora como etapa da lista, ou InvalidStepId
│   ├── parseStepNumber.ts                    # só o formato: inteiro de 1 em diante
│   ├── rule                                  # isStepNumber, hasUniqueStepIds
│   ├── Step.ts                               # { id, label, description }
│   ├── Steps.ts                              # a lista não vazia: a ordem é a do fluxo
│   └── StepId.ts                             # o id da etapa: número, único dentro da produção
├── text                                      # texto
│   └── rule                                  # regras que os campos de texto compartilham
│       ├── hasNoControlCharacters.ts         # sem nenhum caractere de controle
│       ├── hasNoControlExceptNewline.ts      # sem controle, exceto a quebra de linha
│       ├── isAtMostLength.ts                 # cabe em N caracteres, contados por caractere
│       └── isNonBlankText.ts                 # o texto tem ao menos um caractere que não é espaço
├── time                                      # tempo
│   ├── calendarDate                          # as regras do dia do calendário, sem Date
│   │   ├── DateParts.ts                      # ano, mês e dia como números
│   │   ├── longMonths.ts                     # os meses de 31 dias
│   │   ├── monthLength.ts                    # quantos dias tem o mês naquele ano
│   │   ├── partsOf.ts                        # separar o texto em ano, mês e dia
│   │   └── rule                              # regras da data
│   │       ├── divisibleBy.ts                # é múltiplo do divisor
│   │       ├── hasCalendarFormat.ts          # tem o formato AAAA-MM-DD
│   │       ├── hasDayInMonth.ts              # o dia existe naquele mês e ano
│   │       ├── hasMonthInRange.ts            # o mês está entre 1 e 12
│   │       ├── isCalendarDate.ts             # tem o formato e é um dia que existe
│   │       ├── isExistingCalendarDay.ts      # o dia existe no calendário
│   │       ├── isLeapYear.ts                 # o ano é bissexto
│   │       └── notDivisibleBy.ts             # não é múltiplo do divisor
│   ├── instant                               # um momento único, em texto UTC, sem Date
│   │   ├── Instant.ts                        # AAAA-MM-DDTHH:mm:ss.sssZ, com marca
│   │   ├── parseInstant.ts                   # o único ponto de criação de Instant
│   │   └── rule                              # regras do instante
│   │       ├── hasExistingInstantDay.ts      # o dia da data existe no calendário
│   │       ├── hasHourInRange.ts             # a hora vai de 00 a 23
│   │       ├── hasInstantFormat.ts           # tem o formato AAAA-MM-DDTHH:mm:ss.sssZ
│   │       ├── hasMinuteInRange.ts           # o minuto vai de 00 a 59
│   │       ├── hasSecondInRange.ts           # o segundo vai de 00 a 59
│   │       └── isInstant.ts                  # tem o formato e a data e a hora existem
│   └── ports                                 # contratos do tempo
│       └── InstantSource.ts                  # que momento é este: now()
├── validation                                # a leitura de um formulário, sem parar no primeiro erro
│   ├── bothValid.ts                          # junta duas validações: os erros das duas se somam
│   ├── FieldErrors.ts                        # as mensagens de cada campo, pelo nome do campo
│   ├── mergeFieldErrors.ts                   # junta dois conjuntos de erros de campo, na ordem
│   ├── NoField.ts                            # o resultado de um campo que não veio: nenhuma chave
│   └── readOptionalField.ts                  # lê um campo que pode não ter vindo
└── value                                     # tipos de marca
    ├── Brand.ts                              # a marca, só em tempo de compilação
    └── makeBrand.ts                          # o único ponto de asserção que cria um valor
```

## Exemplo de uso

Mover uma cena para onde foi solta. O alvo calcula o lugar, e `placeScene` confere se o fluxo permite:

```ts
const target = sceneDropTarget(column, sceneUnderPointer);

chainResult(target.placementFor(scene), (placement) => placeScene(scene, placement)).resolve(
  (moved) => show(moved),
  (error) => show(error.message),
);
```

Ler o título de uma cena, tirando os espaços das pontas uma vez e recusando o que a regra não admite:

```ts
const title = parseSceneTitle('  A Chegada  '); // sucesso, com o texto 'A Chegada'
const refused = parseSceneTitle('A\tChegada'); // InvalidSceneTitle (SFL-VAL-TTL-001)
```

Um texto vazio, só de espaços, longo demais ou com caractere de controle devolve o
`InvalidSceneTitle` sem lançar exceção, e a mensagem do erro não repete o texto recebido.

## Dependências externas

Nenhuma. O domínio usa só a linguagem: `Math`, `Number`, `Array`, `Map` e expressões regulares. Não
depende de nenhuma outra camada do projeto, de React, do navegador, nem de qualquer mecanismo de
persistência ou de rede: essas implementações vivem na infraestrutura.

## Testes

Vitest, sem dependência nova. Os testes **não** moram aqui: ficam em `tests/domain/`, espelhando estes
pacotes (`src/domain/step/canMove.ts` é testado por `tests/domain/step/canMove.test.ts`), e cada um é
um teste unitário puro, sem preparar ambiente. As fábricas de valores com marca (`aScene`, `aSceneId`,
`aPosition` e `aColumnOf`) ficam em `tests/support/factories/`.

### Executar

```bash
pnpm vitest run tests/domain tests/architecture
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige que
toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.
Atualize-a a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `success`, `failure` e a operação-base `resolve` | `success.test.ts`, `failure.test.ts` |
| `newActionId`, `ActionId` | `newActionId.test.ts` (usa o identificador da porta, pede um novo a cada gesto, e o tipo recusa um texto solto) |
| `errorFieldsOf` | `errorFieldsOf.test.ts` (um `Error` vira o nome, a mensagem e a pilha; o resto vira um campo só, sem ser convertido) |
| `logFieldOf`, `logAt`, `logLevelOf` | os três `*.test.ts` de mesmo nome (o nome e o valor separados, o nível dado e os campos na ordem, e uma entrada por categoria de erro, sem nenhuma a mais) |
| `parseProductionId` | `parseProductionId.test.ts` (o texto lido como o próprio id, e o vazio e o só de espaços recusados com `InvalidProductionId`) |
| `parseSceneId`, `isNonBlankText`, `parseStepId`, `parseStepNumber`, `isStepNumber`, `hasUniqueStepIds` | os `*.test.ts` de mesmo nome (o texto vazio e só de espaços recusados; `parseStepId` aceita só ids da lista e recusa a etapa 0, a fracionária e `NaN`; `parseStepNumber` confere só o formato; ids repetidos recusados) |
| `logLevelRank`, `isAtLeastLevel` | os dois `*.test.ts` de mesmo nome (os níveis em ordem crescente de gravidade, uma entrada por nível, e todas as combinações de nível e mínimo) |
| `parseInstant`, `isInstant` e as cinco regras de `time/instant/rule` | os sete `*.test.ts` de mesmo nome (o texto sem milissegundos, sem o `Z` ou com fuso recusado, `2025-02-30` e `2024-02-29`, e a hora 24, o minuto 60 e o segundo 60 recusados) |
| `mapError`, `fromAbsence` | os dois `*.test.ts` de mesmo nome (o outro lado passa sem chamar a função; `0`, `""` e `false` são valores que existem, e só `undefined` é ausência) |
| `collectResults` | `collectResults.test.ts` (os valores na mesma ordem, a lista vazia como sucesso, o primeiro erro quando algum falhou, e a lista recebida intacta) |
| `mapResult`, `chainResult`, `chainResultAsync` | os três `*.test.ts` de mesmo nome (o erro passa sem chamar a transformação nem o próximo passo; a promessa resolve com a falha, e não rejeita) |
| `allOf`, `anyOf`, `requireThat` | os três `*.test.ts` de mesmo nome (lista vazia, parada na primeira regra que decide, a entrada ou o erro montado a partir dela) |
| `makeBrand`, `Brand` | `makeBrand.test.ts` (o mesmo valor em execução, o tipo marcado, e a troca recusada pelo compilador) |
| `canMove`, `nextStepsOf`, `firstStepOf`, `asSteps`, `StepId` | os `*.test.ts` de mesmo nome (o fluxo é a ordem da lista, também quando os ids não são 1 a 5 nem crescentes; a última etapa e uma etapa que a lista não tem não avançam; lista vazia não é `Steps`) |
| `hasNoControlCharacters`, `hasNoControlExceptNewline`, `isAtMostLength` | os três `*.test.ts` de mesmo nome (tabulação, quebra de linha, `\u0000` e `\u007f`; a quebra de linha que só a regra de várias linhas aceita; e o emoji contado como um caractere) |
| `SCENE_TITLE_MAX_LENGTH`, `isSceneTitle`, `parseSceneTitle` | os três `*.test.ts` de mesmo nome (o limite de 80, o título vazio, só de espaços, longo demais e com controle recusados, as pontas tiradas e o meio intacto, e `"  Cena  "` igual a `"Cena"`) |
| `DESCRIPTION_MAX_LENGTH`, `isSceneDescription`, `parseSceneDescription` | os três `*.test.ts` de mesmo nome (o limite de 500, a quebra de linha aceita, o vazio como descrição vazia, e a tabulação e o excesso recusados) |
| `RECORD_LOCATION_MAX_LENGTH`, `isRecordLocation`, `parseRecordLocation` | os três `*.test.ts` de mesmo nome (o limite de 80, o vazio como local vazio, e o excesso e a quebra de linha recusados) |
| `isPositiveIntegerText`, `parseEpisodeNumber` | os dois `*.test.ts` de mesmo nome (`"1"`, `"10"` e `" 7 "` lidos como número, e o vazio, o zero, o negativo, o fracionário, o com zero à esquerda e o de dez algarismos recusados) |
| `isNonNegativeSafeInteger`, `isPageNumber`, `isPageSize`, `MAX_PAGE_SIZE`, `DEFAULT_PAGE_SIZE` | os cinco `*.test.ts` de mesmo nome (o zero e o maior inteiro seguro, o fracionário, o negativo e o infinito recusados, a página 0 recusada, o tamanho 100 aceito e o 101 recusado, e o tamanho padrão dentro do teto) |
| `parsePageNumber`, `parsePageSize`, `parseTotalCount` | os três `*.test.ts` de mesmo nome (cada valor válido lido como ele mesmo, o total zero de uma coluna vazia, e o tamanho acima do teto recusado com `InvalidPageSize` em vez de cortado) |
| `bothValid`, `mergeFieldErrors`, `readOptionalField`, `validationFailedError` | os quatro `*.test.ts` de mesmo nome (duas validações que valem trazem os dois valores; uma que falha ou as duas trazem os erros de todas as que falharam, na ordem, e juntar o resultado com outro soma os erros; as mensagens do mesmo campo ficam na ordem em que chegam; um campo ausente não é lido, e o vazio que veio é lido; o erro de formulário junta os `fieldErrors` e não repete nenhum valor) |
| `readNewScene`, `readSceneChanges` | os dois `*.test.ts` de mesmo nome (os campos lidos como valores do domínio; o título e o episódio obrigatórios na criação; só os campos que vieram na edição, e um campo recusado não esconde os outros; todos os erros de uma vez, na ordem dos campos, e nenhum valor digitado na mensagem; sem juntar os erros, seis testes caem) |
| `NewSceneInput`, `SceneChangesInput`, `FieldErrors`, `NoField`, `ValidationFailed` | os testes de quem os usa | são tipos, sem valor em execução |
| As fábricas de erro | `invalidProductionIdError.test.ts`, `invalidPageNumberError.test.ts`, `invalidPageSizeError.test.ts`, `invalidTotalCountError.test.ts`, `invalidEnvironmentError.test.ts`, `invalidSceneTitleError.test.ts`, `invalidDescriptionError.test.ts`, `invalidEpisodeNumberError.test.ts`, `invalidRecordLocationError.test.ts`, `invalidTransitionError.test.ts`, `noRoomForPositionError.test.ts`, `invalidPositionError.test.ts`, `invalidInstantError.test.ts`, `invalidSceneIdError.test.ts`, `invalidStepIdError.test.ts`, `sceneNotFoundError.test.ts`, `networkFailureError.test.ts`, `unexpectedStatusError.test.ts`, `malformedResponseError.test.ts` (categoria, `kind`, código e mensagem; as de título, descrição, episódio e local presas ao campo; a de `sceneNotFound` e a de `unexpectedStatus` não repetem o id nem o status na mensagem) |
| `isValidPosition`, `parsePosition`, `Position` | os três `*.test.ts` de mesmo nome (bordas dos inteiros seguros, fracionário, negativo, `NaN` e infinito) |
| `POSITION_STEP`, `hasRoomBetween`, `gapAtSlot`, `positionBetween` | os quatro `*.test.ts` de mesmo nome (todos os encaixes de uma coluna, o ponto médio arredondado para baixo, `NoRoomForPosition` e `InvalidPosition`) |
| `partsOf`, `monthLength`, `longMonths` | os três `*.test.ts` de mesmo nome (separar o texto em ano, mês e dia, ano bissexto, meses de 30 e 31 dias) |
| As oito regras de `time/calendarDate/rule` | os oito `*.test.ts` de mesmo nome (`2025-6-5`, `2025-02-30`, `1900-02-29` recusados; `2024-02-29` e `2000-02-29` aceitos) |
| `compareScenes`, `isBefore` | `compareScenes.test.ts`, `isBefore.test.ts` (posição, desempate pelo id, `"10"` antes de `"2"`) |
| `isSameStep`, `isImmediateNextStep`, `isAllowedMove`, `requireValidMove` | os quatro `*.test.ts` de mesmo nome (cada etapa; pular, voltar e sair da última recusados) |
| `hasChanges`, `changedFieldNames`, `editScene` | os três `*.test.ts` de mesmo nome (a edição vazia recusada e o texto vazio contado como valor, os nomes em ordem alfabética e sem valores, e a edição que troca só os campos dados, carimba o `updatedAt`, deixa o `createdAt`, o lugar e a identidade, e não altera a cena recebida) |
| `placeScene` | `placeScene.test.ts` (avança, reordena, reordena na última etapa, três recusas, a cena recebida não muda, e o `updatedAt` carimbado com o instante dado, trocando o anterior e deixando o `createdAt` como estava) |
| `recordedStamp`, `unrecordedStamp`, `parseStamp` | os três `*.test.ts` de mesmo nome (o instante registrado como texto, o carimbo ausente como texto vazio sem inventar data, o vazio lido como a cena nunca carimbada, e o texto sem milissegundos, com fuso, com dia inexistente ou com espaço nas pontas recusado com `InvalidInstant`) |
| `othersInColumn`, `placeInSlot`, `isMovingDownWithin`, `slotNextTo` | os quatro `*.test.ts` de mesmo nome (cada encaixe, coluna vazia, subir, descer, vir de outra coluna) |
| `emptyBoardOf`, `columnOf`, `mapColumns`, `replaceColumn`, `findScene`, `removeScene`, `insertScene`, `moveSceneTo` | os `*.test.ts` de mesmo nome (uma coluna por etapa da produção, e nenhuma a mais; `columnOf` devolve coluna vazia para etapa que o quadro não tem; cada operação só toca o que deve, mantém a ordem de posição e depois id, não altera o quadro recebido, e mover uma cena que não está carregada devolve o mesmo quadro) |
| `displayedBoard`, `isPendingScene`, `moveStarted`, `moveConfirmed`, `moveFailed`, `columnLoaded`, `emptyBoardStateOf`, `newOperationId` | os oito `*.test.ts` de mesmo nome (o confirmado com os pendentes por cima, e dois da mesma cena que se compõem; a falha de `m1` tira `m1` e `m3`, da mesma cena, e deixa `m2`, de outra, com `a` de volta à etapa 1 e `b` na 2; a confirmação põe a cena como o servidor a devolveu; sem tirar os seguintes da mesma cena, dois testes caem) |
| `addScenes`, `scenesLoaded` | os dois `*.test.ts` de mesmo nome (cada cena na coluna da sua etapa e na ordem dela, a repetida trocada e nunca duplicada, a que mudou de etapa saindo da coluna antiga, o quadro recebido intacto e os pendentes por cima) |
| `hasMorePages`, `pageQueryOf` | os dois `*.test.ts` de mesmo nome (o total exato coberto, um item além, duas páginas; a consulta com o tamanho do projeto e a página 0, a negativa, a fracionária e `NaN` recusadas) |
| `matchKind`, `Handlers` | `matchKind.test.ts` (a entrada do `kind`, a variante com os campos dela, só uma entrada chamada, e a tabela sem uma variante que não compila) |
| `Board`, `BoardState`, `PendingMove`, `OperationId` | os testes de quem os usa | são tipos, sem valor em execução |
| `columnDropTarget`, `sceneDropTarget` | os dois `*.test.ts` de mesmo nome (a posição final de cada caso, e `NoRoomForPosition` com as vizinhas coladas) |
| Estrutura da camada | os dez testes de `tests/architecture`: `dependencyRule`, `absoluteImports`, `noBarrels`, `oneExportPerFile`, `makeBrandUsage`, `noImportCycles`, `errorCodes`, `testsMirrorSource`, `noCaseCollisions` e `sideEffectsOnlyInInfrastructure` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `Result`, `Rule` | `success.test.ts`, `failure.test.ts` e `requireThat.test.ts` | são interfaces; o único caminho até elas é `resolve` e a regra aplicada |
| `DomainErrorShape`, `DomainError`, `ErrorCategory`, as quatro `*ErrorShape` e as quatro uniões de categoria (`RuleViolationError`, `ValidationError`, `NotFoundError`, `IntegrationError`) | os testes das fábricas de erro | só existem como contrato de uma variante, e cada variante os exercita |
| `InvalidTransition`, `NoRoomForPosition`, `InvalidPosition`, `SceneNotFound`, `NetworkFailure`, `UnexpectedStatus`, `MalformedResponse` | o teste da fábrica de mesmo nome | o tipo é o que a fábrica devolve |
| `InstantSource`, `Instant` | `sinkLogRecorder.test.ts`, em `tests/infrastructure`, com o fake `instantSourceFake` | são o contrato da porta e a forma do dado; o fake devolve os instantes que o teste escolhe |
| `sceneFromDraft`, `endOfColumn` | os `*.test.ts` de mesmo nome (a cena nasce na etapa dada com o id, a posição e os campos dados e os dois carimbos iguais; a posição do fim é um espaçamento acima da última, o primeiro espaçamento numa coluna vazia, e `InvalidPosition` quando já não é um inteiro seguro; sem olhar o fim da coluna, seis testes caem) |
| `SceneCreator`, `NewScene` | `createCreateScene.test.ts`, em `tests/application`, com o fake `sceneCreatorFake` | são o contrato da porta e a forma dos dados; o caso de uso prova que a cena chega à porta com o `ActionId`, e o que cada falha faz |
| `SceneSaver`, `SceneChanges` | `createUpdateScene.test.ts`, em `tests/application`, com o fake `sceneSaverFake` | são o contrato da porta e a forma dos dados; o caso de uso prova que a edição chega à porta com o que ela muda e o `ActionId`, e o que cada falha dela faz |
| `ScenePlacementSaver`, `SceneGatewayError`, `IdSource` | `createMoveScene.test.ts`, em `tests/application`, com os fakes `scenePlacementSaverFake` e `idSourceFake` | são o contrato da porta; o caso de uso que a consome prova o que cada falha dela faz e que o `ActionId` chega até ela |
| `SceneFetcher`, `ScenePageQuery`, `ScenePage`, `PageNumber`, `PageSize`, `TotalCount` | `createLoadScenes.test.ts`, em `tests/application`, com o fake `sceneFetcherFake` | são o contrato da porta e as formas dos dados; o caso de uso prova que a consulta chega inalterada, que o `ActionId` a acompanha e o que cada falha faz |
| `LogRecorder`, `LogField`, `LogLevel` | `logAt.test.ts` e `createMoveScene.test.ts`, com o fake `logRecorderFake` | são o contrato do log e as formas dos dados; o fake guarda os eventos e o teste os compara |
| `Scene`, `SceneId`, `SceneTitle`, `SceneDescription`, `RecordLocation`, `EpisodeNumber`, `Stamp`, `Column`, `Placement`, `DropTarget`, `MoveRequest`, `PositionGap`, `PositionError`, `DateParts` | os testes das peças que os recebem ou devolvem | são formas de dados, sem valor em execução |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #1 | Nasce a camada: `value` (`Brand`, `makeBrand`), `result` (`Result`, `success`, `failure`, `mapResult`, `chainResult`), `rule` (`Rule`, `allOf`, `anyOf`, `requireThat`) e `errors` (o contrato, as categorias `rule-violation` e `validation`, e cinco variantes com código `SFL-…`). Modela as etapas (`step`), a data de calendário sem `Date` (`time/calendarDate`), a cena e a posição por chave de ordem (`scene`, `scene/position`, `scene/order`, `scene/rule`) e a soltura na coluna (`board`). A cena só fica na etapa ou avança uma, e a data de gravação não pode ser anterior a hoje. Nenhum código do legado depende ainda da camada. |
| #2 | Acrescenta as categorias `not-found` e `integration` (`SceneNotFound`, `NetworkFailure`, `UnexpectedStatus` e `MalformedResponse`), `chainResultAsync` em `result` e o pacote `ports`, com `ScenePlacementSaver`, a porta que grava a etapa e a posição de uma cena, e `SceneGatewayError`. |
| #3 | Acrescenta o vocabulário de log (`log`: `LogRecorder`, `LogField`, `logFieldOf`, `logAt`, `logLevelOf`), o gesto da pessoa (`action`: `ActionId` e `newActionId`) e a porta `IdSource`. `ScenePlacementSaver.savePlacement` passa a receber o `ActionId` do gesto. |
| #4 | Acrescenta a leitura de um valor vindo de fora: `parseSceneId` e `parseStepId` (com `InvalidSceneId` e `InvalidStepId`, `stepById` e `isNonBlankText`) e as operações `mapError` e `fromAbsence` em `result`. |
| #5 | Acrescenta o momento e quem o diz: `Instant` (texto ISO-8601 em UTC, com `parseInstant`, `InvalidInstant` e as regras de `time/instant/rule`) e a porta `InstantSource`. Acrescenta a ordem de gravidade dos níveis de log (`logLevelRank` e `isAtLeastLevel`), que os destinos usam para o corte. |
| #6 | Acrescenta o erro de validação `InvalidEnvironment` (`SFL-VAL-ENV-001`), que a leitura do ambiente devolve quando a configuração falta ou não serve. |
| #7 | A `Scene` passa a ter `title`, `description`, `episode`, `recordDate` e `recordLocation`, cada um com o seu tipo, o único ponto de criação (`parseSceneTitle`, `parseSceneDescription`, `parseEpisodeNumber`, `parseRecordDate`, `parseRecordLocation`) e o seu erro de validação. A data de gravação é um Null Object (`RecordDate`), e as regras de texto compartilhadas ficam em `text/rule`. |
| #8 | Acrescenta a paginação (`page`: `PageNumber`, `PageSize`, `TotalCount`, o teto e o padrão do tamanho, e os erros `InvalidPageNumber`, `InvalidPageSize` e `InvalidTotalCount`), a consulta e a página de cenas (`scene/page`) e a porta `SceneFetcher`, que busca uma página de uma coluna. |
| #9 | Acrescenta `collectResults` em `result`, que junta uma lista de resultados num só. |
| #10 | A `Scene` passa a ter os carimbos `createdAt` e `updatedAt`, do sistema, com `Stamp` (Null Object), `recordedStamp`, `unrecordedStamp` e `parseStamp`. `placeScene` passa a receber o instante e a gravá-lo em `updatedAt`, o que muda a sua assinatura. O `ScenePlacementSaver` passa a gravar também o carimbo da atualização. |
| #11 | Sai a data de gravação editável: a `Scene` perde o `recordDate`, e saem `RecordDate`, `parseRecordDate`, as regras do B4 (`DateCheck`, `isNotInThePast`, `requireNotInThePast`) e os erros `RecordDateInPast` e `InvalidCalendarDate`. Saem também o tipo `CalendarDate` e o `parseCalendarDate`, que só o `recordDate` usava. Ficam as regras de `time/calendarDate`, que o `Instant` usa. |
| #12 | Acrescenta a edição dos campos de uma cena (`scene/edit`: `SceneChanges`, `editScene`, `hasChanges` e `changedFieldNames`) e a porta `SceneSaver`, que grava a edição. Passam a valer `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes`, que os documentos já mandavam ligar e o `tsconfig` não ligava. |
| #16 | `LogLevel` ganha o nível `debug`, o menor: `logLevelRank` passa a ter quatro níveis, e a `SceneFetcher` recebe o `AbortSignal` de quem pediu. |
| #17 | `stepIds` passa a se chamar `allStepIds`: o tipo é `StepId`, a lista de todas as etapas é `allStepIds`, e os dois nomes deixam de diferir só pelo plural e pela primeira letra. |
| #18 | Acrescenta a criação de uma cena: `scene/draft` (`NewScene` e `sceneFromDraft`), `FIRST_STEP`, `endOfColumn` e a porta `SceneCreator`, que grava a cena nova. |
| #20 | Acrescenta a leitura dos formulários: `ValidationFailed` (`SFL-VAL-FRM-001`), o pacote `validation` (`bothValid`, `mergeFieldErrors`, `readOptionalField`) e `readNewScene` e `readSceneChanges`, que leem o texto digitado e devolvem todos os erros de campo de uma vez. |
| #21 | Acrescenta o estado do quadro: `Board` (uma coluna por etapa) e as operações sobre ele, e `board/state` (`BoardState` com o confirmado e os movimentos pendentes, `displayedBoard`, e `moveStarted`, `moveConfirmed`, `moveFailed` e `columnLoaded`). O estado é do domínio, e não de React, porque as transições são regras. |
| #22 | Acrescenta as produções: `Production`, `ProductionId` com `parseProductionId` (e `InvalidProductionId`, `SFL-VAL-PRD-001`), e a porta `ProductionFetcher`, com `ProductionGatewayError`. A regra `isNonBlankText` sai de `scene/id/rule` para `text/rule`, porque o id de cena e o de produção a compartilham. |
| #24 | Acrescenta o que o quadro só de leitura precisa: `match` (`Handlers` e `matchKind`, o despacho exaustivo por tabela), `hasMorePages`, `pageQueryOf`, `addScenes` e `scenesLoaded`, que juntam ao quadro uma página que chegou sem trocar a coluna. |
| #27 | `LogLevel` ganha o nível `critical`, o maior, só da última rede: `logLevelRank` passa a ter cinco níveis. Acrescenta `errorFieldsOf`, que transforma o que foi lançado nos campos do evento. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/domain/
```
