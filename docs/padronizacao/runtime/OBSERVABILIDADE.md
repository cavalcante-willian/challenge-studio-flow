[← Índice](../../PADRONIZACAO_INDEX.md) · [← ASSINCRONIA.md](ASSINCRONIA.md)

# Observabilidade — React / TypeScript

> **Escopo**: a observabilidade de uma aplicação que roda **no navegador de quem a
> usa**. A diferença que define tudo: **não há servidor nosso para onde os logs
> fluam** — o log nasce numa máquina que não controlamos, e quem investiga um
> problema **não tem acesso a ela**. Por isso o projeto mantém **uma porta de log
> única**, **correlaciona cada gesto da pessoa** com um identificador que viaja até
> o servidor, **mascara** o que não pode sair, guarda as últimas linhas **em
> memória** e oferece **um diagnóstico que a própria pessoa decide enviar**. Ver
> [Premissas de Observabilidade](#premissas-de-observabilidade).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a regra
> normativa é o texto conceitual. **As peças aqui propostas foram implementadas em
> protótipo e executadas**; os resultados estão nas seções onde importam
> (formato da linha, máscara, injeção de linha, buffer, correlação até o servidor,
> captura global e exportação). O **código** é em inglês; **os nomes de evento
> também** (são código); **comentários e documentação** são em português.
>
> **Documentos relacionados**: [`ERROS.md`](../qualidade/ERROS.md),
> [`API.md`](../qualidade/API.md), [`ASSINCRONIA.md`](ASSINCRONIA.md),
> [`SEGURANCA.md`](../qualidade/SEGURANCA.md) e
> [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md).

Define como o aplicativo expõe o seu estado em operação: a porta de log, a
correlação por ação, os níveis, o mascaramento que mantém dado sensível fora do
log, a ausência de telemetria, o diagnóstico exportável, os eventos registrados e
os destinos — o que precisa estar visível **quando alguém relatar que "não
funcionou"**, e o que nunca sai da máquina da pessoa.

**Quando consultar:**

- Ao adicionar qualquer log novo — nível, campos e evento
- Ao decidir se uma informação deve ser registrada
- Ao criar um caso de uso, uma chamada HTTP ou um ponto de captura de erro
- Ao mexer nos destinos, no buffer ou no diagnóstico exportável
- Ao investigar um problema relatado por alguém

---

## Premissas de Observabilidade

| Tema | Regra neste projeto |
|---|---|
| Infraestrutura de log | `console` do navegador **e** um **buffer em memória**, só no adaptador; o resto do código **nunca** toca `console` |
| Interface única | `LogRecorder`, uma porta fina do domínio ([seção 1](#1-logging-estruturado--uma-porta)) |
| Campos nomeados | `logFieldOf(nome, valor)` → `chave=valor`; o dado separado do evento |
| Nível `critical` | o navegador não tem `fatal`: sai em `console.error`, e é o nível da **última rede** |
| Correlação | **`ActionId` por gesto**, passado **explicitamente** (o navegador não tem contexto assíncrono ambiente) e enviado ao servidor como `X-Request-Id` ([seção 2](#2-correlação-por-ação-do-usuário)) |
| Sessão | um **`sessionId`** por carga da página, acrescentado a toda linha |
| Dado sensível | máscara **por nome de campo** + **rede de segurança por padrão**; nunca corpo de requisição ou resposta ([seção 4](#4-dados-sensíveis-fora-do-log)) |
| Linha única | quebra de linha e caractere de controle viram `_` (injeção de log) |
| Destinos | console e buffer circular **locais**; **nenhum destino remoto** ([seção 5](#5-sem-telemetria)) |
| Diagnóstico | arquivo **exportado pela pessoa**, já mascarado; é o substituto do relatório automático ([seção 7](#7-diagnóstico-no-lugar-do-health-check)) |
| Métricas | **não se aplica** como serviço; durações vão nos eventos ([seção 6](#6-métricas--não-se-aplica-como-serviço)) |
| Configuração | **por tabela, na composição**, por ambiente — nunca por `if` no código ([seção 9](#9-destinos-buffer-e-configuração)) |

---

## 1. Logging Estruturado — Uma Porta

Todo log passa pela **interface única do projeto**, injetada onde é usada. Nenhum
código — fora do adaptador — chama `console`.

```ts
// domain/log/LogLevel.ts — os níveis entram quando há quem os emita: hoje, debug | info | warn | error
export type LogLevel = 'debug' | 'info' | 'warn' | 'error';

// domain/log/LogField.ts — o dado, separado do evento
export interface LogField { readonly name: string; readonly value: unknown }

// domain/log/logFieldOf.ts — o sufixo evita dois arquivos que só diferem na caixa (LogField.ts)
export const logFieldOf = (name: string, value: unknown): LogField => ({ name, value });

// domain/log/LogRecorder.ts — a ÚNICA operação que um adaptador ou um fake implementa
export interface LogRecorder {
  record(level: LogLevel, event: string, fields: readonly LogField[]): void;
}

// domain/log/logAt.ts — registra no nível dado. Uma função por nível só nasce quando há quem a use
export const logAt = (recorder: LogRecorder, level: LogLevel, event: string, ...fields: readonly LogField[]): void =>
  recorder.record(level, event, fields);

// domain/log/logLevelOf.ts — o nível de um erro sai da categoria, como tabela
export const logLevelOf: Record<ErrorCategory, LogLevel> = { /* not-found: warn, integration: error… */ };
```

```ts
// CORRETO — evento estável, dados em campos nomeados
logAt(log, 'info', 'scene.moved', logFieldOf('actionId', actionId), logFieldOf('sceneId', scene.id), logFieldOf('to', step));
// → 2026-11-27T15:25:46.276Z INFO     [20355dae-487d-419f-83c0-246845d83d84] scene.moved sceneId=2 to=3

// ERRADO — saída solta, e o objeto inteiro (que pode trazer o que ninguém previu)
console.log('cena movida', scene, response);
```

**Verificado** (protótipo executado): a linha tem **data em UTC**, o **nível**, o
`actionId` entre colchetes (ou `-` quando a linha não tem uma ação), o evento e os
campos em `chave=valor`.

**A implementação** (`infrastructure/log/recorder/sinkLogRecorder`) é a **única** que
conhece os destinos: acrescenta o instante (vindo do `Clock`, em UTC) e o
`sessionId`, **mascara** os campos (seção 4), monta a linha e a entrega a cada
destino. **Nada de formato ou de destino é código de chamada.**

**Regras:**

- **Uma única superfície.** `domain`, `application` e `presentation` veem só a
  porta. Quem conversa com o `console` é o adaptador — e um teste de arquitetura
  (`sideEffectsOnlyInInfrastructure`,
  [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#a-regra-é-verificável-não-de-boa-vontade))
  falha se `console.*` aparecer fora de `infrastructure/log`.
- **O dado chega como campo nomeado, separado do evento** — é o que permite
  filtrar, agrupar e mascarar. A mensagem **não** é uma frase com o valor dentro.
- **O evento é um nome estável, não uma frase**: minúsculas, em inglês,
  `assunto.fato` (`scene.moved`, `http.request_completed`). Nome estável é o que se
  filtra e se conta; frase muda de redação.
- **Evento descreve o fato; campos descrevem os dados.** "falhou ao salvar" não diz o
  quê; tudo embutido na frase não deixa campo para filtrar.
- **Quem registra é quem sabe.** O caso de uso registra o evento **de negócio** (ele
  conhece a ação e o resultado); o `httpClient` registra a **requisição**; a última
  rede registra o **erro inesperado**. Um componente não registra regra — ele
  **apresenta**, e só o `AppErrorBoundary` e a composição tocam a porta na interface.
- **A porta é injetada** (contexto da interface, ou parâmetro do caso de uso). Nenhum
  módulo cria o seu próprio registrador.

**Por quê:** consistência de formato, possibilidade de redirecionar e filtrar sem
recompilar, e **um único ponto** onde o mascaramento acontece. Sem a porta, cada
`console.log` é uma decisão individual sobre o que pode sair — e ela é tomada por
quem tem pressa.

---

## 2. Correlação por Ação do Usuário

Num servidor, um filtro cria o identificador da requisição e um contexto ambiente
de log o carrega até cada linha. **No navegador não existe esse contexto**: uma
`async function` que espera uma rede não carrega nada consigo, e o JavaScript não
tem um equivalente estável ao armazenamento local de contexto assíncrono. A
correlação precisa ser **explícita**.

**A unidade de correlação é o gesto da pessoa** — mover uma cena, salvar um
formulário, recarregar uma coluna — e o identificador é o **`ActionId`**, um UUID
gerado no começo do caso de uso (`IdSource`) e **passado adiante como parâmetro**:

```ts
// domain/action/ActionId.ts — o identificador de um gesto. Mora no domínio porque a porta de
// gravação o recebe, e a aplicação não pode ser importada por ela
export type ActionId = Brand<string, 'ActionId'>;

// domain/action/newActionId.ts — a ÚNICA forma de criar um
export const newActionId = (ids: IdSource): ActionId => makeBrand<string, 'ActionId'>(ids.next());
```

**Verificado** (protótipo, contra um `json-server` real): o `ActionId` gerado no
começo do gesto

1. aparece em **todos** os eventos do gesto (`scene.move_started`,
   `http.request_completed`, `scene.moved`) — mesmo identificador, em ordem;
2. **chega ao servidor** como o cabeçalho `X-Request-Id`
   ([`API.md`](../qualidade/API.md#4-pipeline-da-requisição)), igual ao gerado.

```text
2026-11-27T15:25:46.252Z INFO     [20355dae-…] scene.move_started sceneId=2
2026-11-27T15:25:46.276Z INFO     [20355dae-…] http.request_completed method=PATCH path=/scenes/2 status=200 durationMs=23.7
2026-11-27T15:25:46.276Z INFO     [20355dae-…] scene.moved sceneId=2
```

**Regras:**

- **Todo caso de uso cria um `ActionId`** (ou o recebe, quando é parte de outro
  gesto) e o passa ao `httpClient`, que o envia no cabeçalho e o inclui nos seus
  eventos. **Nenhuma** requisição sai sem ele.
- **Uma ação disparada por falha herda o `ActionId` da que a causou.** A coluna
  recarregada **depois** de uma escrita recusada (`reloadsData`) carrega o mesmo
  identificador, e o diagnóstico mostra a causa e a consequência juntas.
- **O `sessionId` identifica a carga da página** e é acrescentado a **toda** linha
  pelo adaptador — ninguém o passa. Várias ações da mesma sessão ficam agrupadas, e
  um relato de "foi depois que eu abri duas abas" tem como ser investigado.
- **Só UUID.** O `ActionId` é gerado por nós (`crypto.getRandomValues`); um valor vindo
  de fora **nunca** vira identificador de log sem leitura.
- **O servidor precisa registrá-lo para a correlação fechar.** O `json-server` do
  desafio **não devolve nem registra** o `X-Request-Id` (verificado), então, contra
  ele, o identificador **só existe nos logs do cliente**. É um limite declarado, e a
  razão de o cliente **não depender** de que o servidor o devolva
  ([`API.md`](../qualidade/API.md#4-pipeline-da-requisição)).
- **Investigação é filtro, não caça.** Aberto o `actionId`, o gesto inteiro — caso
  de uso, requisição, resultado — aparece em ordem.

**Por quê:** uma única ação gera várias linhas em camadas diferentes. Sem correlação,
reconstruir um relato é caça manual por linhas com horário parecido; com ela, é
colar o identificador e ler a sequência.

---

## 3. Níveis de Log

| Nível da porta | Método do `console` | Uso |
|---|---|---|
| `debug` | `console.debug` | detalhe para desenvolvimento; **desligado em produção** |
| `info` | `console.info` | eventos normais de operação (cena movida, requisição concluída) |
| `warn` | `console.warn` | situação inesperada mas não crítica (conflito `409`, cena que sumiu, escrita de desfecho desconhecido) |
| `error` | `console.error` | erro tratado que afeta a operação atual (rede indisponível, `5xx`, resposta malformada) |
| `critical` | `console.error` | erro que **ninguém previu**: a última rede (renderização, `error`, `unhandledrejection`) |

> **O navegador não tem `fatal`.** `critical` sai em `console.error`, e o que o
> distingue é o **nível gravado na linha** (`CRITICAL`) e o buffer: é ele que
> permite **filtrar e alertar** só o crítico.

**O nível sai da categoria do erro** (`categoryBehavior.logLevel`,
[`ERROS.md`](../qualidade/ERROS.md#2-hierarquia-de-erros-por-domínio)), e não é
escolhido caso a caso:

| Categoria do erro | Nível |
|---|---|
| `rule-violation`, `validation` | `info` — é resultado esperado |
| `not-found`, `conflict` | `warn` — o mundo mudou, e a tela vai recarregar |
| `integration` | `error` — rede, status inesperado, resposta malformada |
| (nenhuma: bug) | `critical` — só pela última rede |

**Regras:**

- **Nível é semântica, não filtro de volume.** `error` em situação que se recuperou
  sozinha gera fadiga: quem lê aprende a ignorar `error` e perde o sinal quando o de
  verdade chegar. Recuperou sem intervenção? É `warn`.
- **Resultado de negócio esperado não é `error`.** Uma transição recusada (`pular
  etapa`) é `info`; é a regra funcionando.
- **`debug` não existe em produção**: a tabela de ambientes
  ([seção 9](#9-destinos-buffer-e-configuração)) o corta, e um teste confere.
- **`critical` é exclusivo da última rede.** Código de aplicação não o emite: se ele
  chegou a esse ponto, deixou de ser "previsto".
- **A tabela é vocabulário fechado** — o que não couber, com o evento
  correspondente, entra na [seção 8](#8-eventos-que-o-sistema-registra) no mesmo PR.

---

## 4. Dados Sensíveis Fora do Log

O aplicativo **não manipula dado pessoal** hoje, mas o log é o artefato mais
compartilhado do sistema — **o diagnóstico é enviado por e-mail** —, e a regra vale
como se o dado fosse sensível. Três camadas, da mais forte à mais fraca:

1. **O que nunca entra.** Corpo de requisição, corpo de resposta, objeto inteiro do
   estado, pilha de uma exceção que **não** seja crítica. O log leva **método,
   caminho, status, código e duração**, e **nomes** de campos — nunca valores
   ([`API.md`](../qualidade/API.md#3-erro-como-o-cliente-traduz-cada-resposta)).
2. **Máscara por nome de campo, no adaptador.** O `sinkLogRecorder` mantém uma lista
   **fechada** de nomes sensíveis (`token`, `password`, `senha`, `secret`,
   `authorization`, `cookie`, `email`, `apikey`…): o valor de um campo com esse nome é
   **substituído por `***`**, qualquer que seja o tipo e **qualquer que seja a
   capitalização** — verificado: `token` e `Authorization` foram mascarados, e o
   segredo não aparece na linha. O **nome descreve o dado** (`token`, não `t`): a
   convenção só reconhece o que está bem nomeado.
3. **Rede de segurança por padrão de texto.** Todo **valor de texto** passa por
   uma varredura que mascara as formas **conhecidas** de segredo — um cabeçalho
   `Bearer …`, um JWT (`eyJ….….…`) e credenciais em consulta de URL (`?token=…`,
   `&api_key=…`) —, **mesmo vindas de uma mensagem de exceção ou de um texto
   livre**:

   ```ts
   // infrastructure/log/mask/maskSecretPatterns.ts — só a forma conhecida; o resto passa
   // 'falhou ao chamar https://api.x/scenes?token=abc123&step=1'
   //   → 'falhou ao chamar https://api.x/scenes?token=***&step=1'
   // 'Authorization: Bearer aaa.bbb.ccc'  →  'Authorization: ***'
   ```

   **Verificado**, com os seus **limites**: a varredura mascarou a consulta com
   `token=` e o `Bearer`/JWT; **não** mascarou `password=hunter2` **solto no texto**
   (sem `?` ou `&` antes) — é uma rede, não uma garantia. E um texto hostil de
   ~400 mil caracteres foi processado em **0,5 ms**: as expressões não têm
   repetição aninhada, e **expressão nova com repetição aninhada é recusada** (ReDoS).
   **A defesa principal é o nome do campo e não logar o valor**; o padrão só pega o
   que escapou.

**Linha única e injeção de log.** Uma linha de log é **uma linha**: todo valor
passa por `singleLine`, que troca **quebra de linha e caractere de controle** por
`_`. **Verificado:** um valor com `\n` e o texto `ERROR fake.event x=1` forjado
dentro dele saiu **numa linha só** — quem lê o diagnóstico nunca vê uma linha que
não foi nós que escrevemos.

**Regras:**

- **Rastreabilidade sem conteúdo.** Do dado sensível registra-se o suficiente para
  rastrear (um id, um tipo, um nome de campo) — nunca o valor. A validação registra
  **quais campos** falharam, e jamais o que foi digitado
  ([`VALIDACAO.md`](../qualidade/VALIDACAO.md#6-um-só-formato-de-erro-de-validação)).
- **A pilha só no evento `critical`.** Ela traz URLs e caminhos do pacote; vai
  **achatada em uma linha** (`quadros separados por " | "`), e é útil porque o
  mapa de fonte é guardado à parte ([`SEGURANCA.md`](../qualidade/SEGURANCA.md#4-segredos--regra-curta)).
- **O texto de exceção de biblioteca não é confiável**: o evento leva `errorName` e
  `errorMessage` **passados pela varredura**, e nunca `String(error)` nem o objeto.
- **O log não é a trilha de auditoria.** A trilha de quem alterou o quê é do
  **servidor**; o log do cliente é diagnóstico, vive na sessão e some. O
  `X-Request-Id` é o que liga uma à outra.
- **Nada persiste sozinho.** O buffer vive **em memória**; guardá-lo em
  `localStorage` (legível por qualquer script da origem) é decisão registrada.

**Por quê:** o arquivo de diagnóstico não tem o controle de acesso de um sistema —
circula em e-mail e em chamado de suporte. Dado sensível no log vaza por um caminho
que ninguém protegeu.

---

## 5. Sem Telemetria

O aplicativo **não envia** métricas de uso, *analytics* ou relatórios de erro a
servidores externos. A observabilidade é **local**: console e buffer, **na máquina
da pessoa**.

- **Nenhum destino remoto de log** (serviços de relatório de erro, de
  monitoramento de sessão, de *analytics*). Um destino remoto é **dependência nova
  e exportação de dado** — as duas coisas exigem decisão
  ([`SEGURANCA.md`](../qualidade/SEGURANCA.md#1-sem-telemetria-e-sem-terceiros)).
- **Nenhum "relatório automático" ao falhar.** O substituto honesto é o
  **diagnóstico que a pessoa exporta** (seção 7): ela vê o que vai, e decide enviar.
- **Telemetria futura é decisão nova, com registro próprio**, nunca uma adição
  silenciosa de biblioteca que "já manda para fora". Se um dia for adotada, vale:
  consentimento, o mesmo mascaramento da seção 4, o destino na **tabela de
  ambientes** (seção 9) e a atualização de [`SEGURANCA.md`](../qualidade/SEGURANCA.md).
- **`web-vitals`** (6.2.3, avaliada) pode alimentar o log **local** com LCP, INP e
  CLS — e **só** ele; sem envio.

**Por quê:** o log pode conter dado de quem usa; exportá-lo sem decisão registrada
é exportar dado por um caminho que ninguém revisou. Quem implanta decide o que sai
da máquina — por enquanto, nada.

---

## 6. Métricas — Não se Aplica Como Serviço

Um endpoint de métricas agregadas (séries temporais, painéis) **não existe** para um
aplicativo que roda no navegador de cada pessoa: não há onde agregar sem um
destino remoto, que a seção 5 recusa.

O que se perde, e o substituto honesto:

- **Tendência** ("a coluna demora às segundas") **não** é medida em série. O
  substituto parcial é o campo **`durationMs`** do evento `http.request_completed`,
  medido com `performance.now()`
  ([`VALORES.md`](../codigo/VALORES.md#5-relógio--dois-propósitos-dois-relógios)),
  presente em cada linha do diagnóstico.
- **A medição de caminho quente** continua sendo a de
  [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#8-medir-antes-de-otimizar): contagem
  de renderizações e roteiro no navegador, no PR.
- **Vitais** (LCP, INP, CLS), se adotados, entram como evento `perf.web_vital` **local**.

Registrado como **limitação conhecida**, não como omissão.

---

## 7. Diagnóstico no Lugar do Health Check

Um servidor expõe um *health check* para balanceador e orquestrador. **Um aplicativo
de navegador não tem quem o consulte** — mas tem o equivalente do que o *health*
resolve: **saber, quando alguém relata um problema, em que estado o aplicativo
estava**. Duas peças:

### O que o aplicativo diz ao iniciar

O evento **`app.started`** registra, **uma vez**, o que é preciso para interpretar
todo o resto: `version`, `environment` e `apiOrigin` (só o **servidor**, sem
caminho nem credencial). Uma configuração inválida
(`VITE_API_URL` ausente) vira **`app.config_invalid`** (`critical`, com o **nome**
da variável, nunca o valor) e **impede a inicialização com uma tela de configuração
incorreta** ([`VALIDACAO.md`](../qualidade/VALIDACAO.md#2-pontos-de-entrada-externa)).

**A disponibilidade da API não é consultada em intervalo** (nenhum *polling*,
[`ASSINCRONIA.md`](ASSINCRONIA.md#8-nenhuma-assincronia-implícita)): ela aparece
como erro `integration` na primeira operação que a usar, com a mensagem de tentar de
novo.

### O que a pessoa pode exportar

Uma ação explícita — **"Baixar diagnóstico"**, no cabeçalho — gera um arquivo JSON com
**as últimas linhas do buffer, já mascaradas**, mais um cabeçalho:

```json
{
  "version": "0.0.0",
  "sessionId": "…",
  "timeZone": "America/Sao_Paulo",
  "language": "pt-BR",
  "generatedAt": "2026-11-27T15:30:00.000Z",
  "lines": [ "2026-11-27T15:25:46.252Z INFO     [20355dae-…] scene.move_started sceneId=2", "…" ]
}
```

**Verificado** (protótipo): o arquivo exportado **não contém** o segredo que foi
registrado com um nome sensível; e o buffer circular de capacidade 3, depois de 6
eventos, **guardou os 3 últimos, em ordem**.

**Regras:**

- **A exportação é ato explícito da pessoa**, nunca automática, e o conteúdo **já** foi
  mascarado na entrada do buffer — o arquivo não tem uma versão "crua".
- **O cabeçalho leva o que ajuda a investigar e nada que identifique a pessoa**:
  versão, ambiente, `sessionId`, **fuso horário** (o defeito de data de gravação
  depende dele) e idioma. **Sem** `User-Agent`, sem endereço, sem nome.
- **A peça é uma função pura** (`exportDiagnostics(lines, header)`), testável sem
  navegador; o `Blob` e o clique de download ficam na interface, que **não** importa o
  buffer: recebe o texto pronto por um caso de uso (`application/diagnostics`) que lê a
  porta `DiagnosticsSource`, e a composição liga as duas.
- **O evento `diagnostics.exported`** (`info`) registra **que** foi exportado e
  **quantas linhas**, nunca o conteúdo.
- **Sem o servidor, o diagnóstico é tudo o que há.** Por isso o `actionId` de cada
  linha é o que a pessoa de suporte procura no log do servidor (seção 2).

**Por quê:** um *health check* é o contrato entre o sistema e quem o opera. Para o
aplicativo, "quem o opera" é a pessoa que o usa e a que a atende — e o contrato é
**o que cabe num arquivo que a primeira pode enviar à segunda**.

---

## 8. Eventos Que o Sistema Registra

Critério: **alguém precisaria saber que isso aconteceu** — para suporte ou
diagnóstico? Se sim, gera log com o nível da tabela; se não, não gera — log que
ninguém lê ocupa o buffer (que é pequeno) e o tempo de quem investiga.

| Evento | Nível | Campos principais |
|---|---|---|
| `app.started` | `info` | `version`, `environment`, `apiOrigin` |
| `app.config_invalid` | `critical` | `variable` (o **nome**, nunca o valor) |
| `app.render_error` | `critical` | `errorName`, `errorMessage`, `stack` (achatada) |
| `app.uncaught_error` | `critical` | `errorName`, `errorMessage`, `stack` (achatada) |
| `app.unhandled_rejection` | `critical` | `errorName`, `errorMessage`, `stack` (achatada) |
| `http.request_completed` | `info`; `warn` se `409`; `error` se `5xx` (um `4xx` de negócio, como `404`/`422`, é resultado esperado) | `actionId`, `method`, `path` (sem a consulta), `status`, `durationMs` |
| `http.request_failed` | `error` | `actionId`, `method`, `path`, `failureKind` (`network` \| `timeout` \| `malformed`), `durationMs` |
| `http.request_superseded` | `debug` | `actionId`, `method`, `path`, `durationMs` — pedido superado ou desmontado ([`ASSINCRONIA.md`](ASSINCRONIA.md#3-ordem-das-respostas-o-último-pedido-vence)) |
| `scenes.loaded` | `info` | `actionId`, `step`, `count`, `total` |
| `scenes.load_failed` | nível da categoria | `actionId`, `step`, `code`, `category` |
| `scenes.total_loaded` | `info` | `actionId`, `productionId`, `total` |
| `scenes.total_load_failed` | nível da categoria | `actionId`, `productionId`, `code`, `category` |
| `scenes.total_load_superseded` | `debug` | `actionId`, `productionId` — uma contagem mais nova da mesma produção superou esta, e o resultado dela foi descartado |
| `productions.loaded` | `info` | `actionId`, `count` |
| `productions.load_failed` | nível da categoria | `actionId`, `code`, `category` |
| `productions.load_superseded` | `debug` | `actionId` — uma busca mais nova das produções superou esta, e o resultado dela foi descartado |
| `scenes.load_superseded` | `debug` | `actionId`, `step` — um pedido mais novo da mesma coluna superou este, e o resultado dele, página ou falha, foi descartado |
| `scene.move_started` | `debug` | `actionId`, `sceneId`, `from`, `to` |
| `scene.moved` | `info` | `actionId`, `sceneId`, `from`, `to` |
| `scene.move_rejected` | nível da categoria | `actionId`, `sceneId`, `code`, `category` |
| `scene.updated` / `scene.update_rejected` | `info` / nível da categoria | `actionId`, `sceneId` (e `code`, `category`, e os **nomes** dos campos alterados) |
| `scene.created` / `scene.create_rejected` | `info` / nível da categoria | `actionId`, `sceneId` (e `code`, `category`) |
| `scene.reordered` / `scene.reorder_rejected` | `info` / nível da categoria | `actionId`, `step`, `count` de cenas afetadas (e `code`, `category`) |
| `scene.write_outcome_unknown` | `warn` | `actionId`, `sceneId`, `operation` — escrita abortada ou com prazo estourado ([`ASSINCRONIA.md`](ASSINCRONIA.md#6-cancelar-não-é-desfazer)) |
| `board.column_reloaded` | `info` | `actionId`, `step`, `reason` (`failure` \| `conflict` \| `user`) |
| `validation.rejected` | `info` | `actionId`, `operation`, `fields` (os **nomes**, nunca os valores) |
| `diagnostics.exported` | `info` | `lines` |

**`operation`, `method` e `path` são campos diferentes, e não se misturam.**
`operation` é o **nome lógico do gesto** (`move-scene`, `update-scene`), gravado por
quem o conhece — o caso de uso. `method` e `path` descrevem a **requisição**
(`PATCH`, `/scenes/2`, sem a consulta), gravados pelo `httpClient`, que não conhece a
operação. Uma mesma ação gera as duas famílias, ligadas pelo `actionId`, e uma
consulta por `event` as reúne sem tratar dois formatos no mesmo campo.

**Regras:**

- **Evento novo entra na tabela no mesmo PR** que passa a emiti-lo — tabela que não
  cresce com o sistema vira lista antiga. Um teste (`logEventsAreDocumented`) lê as
  cadeias de evento de `src/` e falha se alguma não está nesta tabela *(esboço;
  validar ao implementar)*.
- **O evento de negócio nasce no caso de uso**, com a porta injetada, e é registrado
  **olhando o `Result` sem alterá-lo** (`resolve`): um evento para o sucesso, outro
  para a recusa. Cada evento é uma peça com uma razão só de mudar (`sceneMoved.ts`,
  `sceneMoveRejected.ts`).
- **O evento sai quando o resultado é conhecido**, e não antes: o cliente não tem
  "commit" que possa falhar depois, mas uma operação **otimista** só registra
  `scene.moved` **quando o servidor confirma**
  ([`ASSINCRONIA.md`](ASSINCRONIA.md#5-atualização-otimista-e-o-desfazer)); o início
  é `debug`.
- **Evento de falha leva o código do erro** (`SFL-…`,
  [`ERROS.md`](../qualidade/ERROS.md#8-código-de-erro-legível-e-verificado-por-teste))
  — é o que liga a linha de log ao `type` da resposta do servidor, quando houver.
- **A leitura que não muda nada e não falha não emite evento** além do
  `http.request_completed`. Um `scenes.loaded` por coluna, e não um por cena.
- **A captura global** (`app.*`) é **um ponto por canal**
  ([`ERROS.md`](../qualidade/ERROS.md#porta-2--a-última-rede-erro-que-ninguém-previu)):
  o Error Boundary, o evento `error` e o `unhandledrejection`. **Verificado**
  (protótipo): disparados os dois eventos do `window`, **cada um virou um evento
  `critical` em uma linha só**, com o nome do erro e a pilha achatada.

---

## 9. Destinos, Buffer e Configuração

O **destino de cada nível** é **dado**, decidido **uma vez** na composição, por uma
tabela por ambiente ([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md#regra-de-ouro)) — nunca
por `if (import.meta.env.DEV)` espalhado.

| Ambiente | Console | Buffer em memória | Observação |
|---|---|---|---|
| `development` | `debug` e acima | `debug` e acima | o terminal de quem desenvolve |
| `production` | **`warn` e acima** | **`info` e acima** | o console da pessoa **não** recebe ruído; o buffer guarda o que o diagnóstico precisa |
| `test` | nenhum | nenhum | os testes usam um registrador **falso** que captura os eventos |

```ts
// composition/buildLogSinks.ts — a tabela decide; ninguém pergunta o ambiente
const sinksByEnvironment: Record<EnvironmentName, readonly LogSink[]> = {
  development: [consoleLogSink('debug'), memoryBufferSink(BUFFER_CAPACITY_LINES)],
  production: [consoleLogSink('warn'), memoryBufferSink(BUFFER_CAPACITY_LINES)],
  test: [],
};
```

**Regras:**

- **Destinos: console e buffer, ambos locais.** Nenhum arquivo, nenhum envio (seção
  5).
- **O buffer é circular e limitado**: guarda as **últimas N linhas** e descarta as
  mais velhas. **Verificado:** com capacidade 3 e 6 eventos, ficaram os 3 últimos,
  em ordem. A capacidade (`BUFFER_CAPACITY_LINES`, **500** de partida) é
  constante nomeada e documentada ([`VALORES.md`](../codigo/VALORES.md#10-constantes-de-domínio-nomeadas));
  é **ponto de partida**, a ser decidido com a medição.
- **A "rotação" é a capacidade.** Um buffer sem teto cresce até pesar a página — o
  análogo de um arquivo que enche o disco. O limite o mantém barato e o histórico
  mais recente sempre legível.
- **O estado mutável do buffer é confinado na fábrica** (`memoryBufferSink`), **com
  dono** (a composição cria uma instância), e **nunca** em escopo de módulo
  ([`ASSINCRONIA.md`](ASSINCRONIA.md#7-sem-estado-global-mutável)).
- **`debug` não existe em produção**, e **um teste confere**: a tabela para
  `production` não inclui `debug` em nenhum destino.
- **O instante vem do `Clock`**, em UTC (`Instant`), e o `sessionId` é gerado uma
  vez, na inicialização. **O formato leva UTC e o `actionId`** para o log de uma
  máquina ser comparável ao de outra e ao do servidor.
- **Mudar de ambiente é mudar a tabela**, não o código que registra.

**Por quê:** o valor do log depende de ele existir **quando a pergunta chegar** — e
a pergunta chega depois, de outra pessoa, sobre uma máquina que ela não tem. O
buffer garante que "o que aconteceu antes" ainda está legível; a tabela garante que
o ruído do desenvolvimento não ocupe o lugar do log útil em produção.

---

## 10. Testes Que Fixam Esta Página

| Teste | Garante | Tipo |
|---|---|---|
| `formatLogLine` | `instante NÍVEL [actionId] evento chave=valor…`; `-` quando não há `actionId` | Unitário |
| `maskField` | o valor de campo com nome sensível vira `***`, **sem** diferenciar maiúsculas (`token`, `Authorization`) | Unitário |
| `maskSecretPatterns` | mascara `?token=…`, `Bearer …` e JWT; **não** muda texto inocente; texto hostil grande termina rápido; **documenta** o que **não** pega (`password=` solto) | Unitário |
| `singleLine` | quebra de linha e caractere de controle viram `_`; o texto forjado fica na **mesma** linha | Unitário |
| `memoryBufferSink` | guarda só as últimas N linhas, em ordem | Unitário |
| `exportDiagnostics` | o arquivo tem o cabeçalho esperado e **não contém** o segredo registrado | Unitário |
| `sinkLogRecorder` | acrescenta `sessionId` e instante, mascara e entrega a **todos** os destinos | Integração |
| `captureGlobalErrors` | `ErrorEvent` e `unhandledrejection` do `window` viram evento `critical` em uma linha | Integração (`jsdom`, eventos sintéticos) |
| `AppErrorBoundary` | erro de renderização vira `app.render_error`; erro de event handler **não** aciona o boundary | Componente |
| **Correlação até o servidor** | o `ActionId` aparece em todos os eventos do gesto e chega ao servidor como `X-Request-Id` | Integração (`node`, servidor real) |
| `buildLogSinks('production')` | não inclui `debug` em nenhum destino | Unitário |
| `logEventsAreDocumented` | todo nome de evento emitido está na tabela da seção 8 | Arquitetura *(esboço)* |
| `sideEffectsOnlyInInfrastructure` | nenhum `console.*` fora de `infrastructure/log` | Arquitetura |
| Caso de uso emite o evento certo | `scene.moved` no sucesso e `scene.move_rejected` com `code` na recusa, **sem alterar o `Result`** (registrador falso) | Unitário |
| Validação não registra valor | o evento `validation.rejected` tem os **nomes** dos campos e **nenhum** valor digitado | Unitário |

*(Entram na tabela de testes exigidos de [`TESTES.md`](../qualidade/TESTES.md#14-testes-exigidos-pelos-outros-documentos).)*

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| `console.log`/`console.error` fora do adaptador | a porta de log (seção 1) |
| Concatenar valor na mensagem (`"cena " + id + " movida"`) | campo nomeado (seção 1) |
| Evento como frase livre, variável | nome estável `assunto.fato` (seção 1) |
| Registrar o objeto inteiro (`scene`, `response`, `error`) | campos nomeados; só nome e mensagem do erro (seções 1 e 4) |
| Requisição sem `X-Request-Id`, ou sem `actionId` nos eventos | todo caso de uso cria o `ActionId` e o passa adiante (seção 2) |
| Gerar identificadores diferentes para a causa e a consequência | a ação disparada por falha herda o `actionId` (seção 2) |
| Esperar que o servidor devolva o `X-Request-Id` | a correlação é do cliente (seção 2) |
| `error` para situação que se recuperou sozinha | `warn` (seção 3) |
| Resultado de negócio esperado como `error` | `info`, pelo nível da categoria (seção 3) |
| `critical` emitido por código de aplicação | só a última rede (seção 3) |
| Corpo de requisição ou de resposta no log | método, caminho, status, código e duração (seção 4) |
| Valor digitado no log de validação | só os **nomes** dos campos (seção 4) |
| Confiar só na varredura por padrão para esconder segredo | o nome do campo e não registrar o valor são a defesa; o padrão é rede (seção 4) |
| Expressão de máscara com repetição aninhada | só formas lineares (seção 4) |
| Texto com quebra de linha no log | `singleLine` (seção 4) |
| Usar o log como trilha de auditoria | a trilha é do servidor; o `X-Request-Id` liga (seção 4) |
| Persistir o log em `localStorage` | buffer em memória (seção 4) |
| Destino remoto, relatório automático de erro, *analytics* | tudo local; diagnóstico exportado pela pessoa (seção 5) |
| Exportação automática do diagnóstico | só por ato explícito (seção 7) |
| `User-Agent`, endereço ou nome no diagnóstico | só o que ajuda a investigar, sem identificar (seção 7) |
| *Polling* de disponibilidade da API | o erro `integration` na primeira operação (seção 7) |
| `if (import.meta.env.DEV)` para decidir log | tabela por ambiente na composição (seção 9) |
| Buffer sem teto, ou em escopo de módulo | circular, limitado, confinado na fábrica (seção 9) |
| `debug` em produção | fora da tabela de `production`, com teste (seção 9) |
| Evento novo sem linha na tabela | tabela da seção 8, no mesmo PR |

---

## Checklist

Antes de adicionar (ou revisar) qualquer log:

- [ ] O log passa pela porta `LogRecorder`, e nenhum `console.*` aparece fora do adaptador?
- [ ] O evento é um nome estável em inglês (`assunto.fato`), e os dados estão em `logFieldOf(...)` nomeados, sem concatenação?
- [ ] Os nomes dos campos descrevem o dado (`sceneId`, `token`), de modo que a máscara os reconheça?
- [ ] Nenhum corpo, objeto inteiro, valor digitado, nem texto de exceção cru entrou no log?
- [ ] O nível sai da categoria do erro (sem `error` recuperável, sem `error` para resultado esperado, sem `critical` fora da última rede)?
- [ ] O evento tem `actionId` e, se é de falha, o código `SFL-…` e a categoria?
- [ ] Toda requisição envia o `X-Request-Id` do `actionId`?
- [ ] O evento está na tabela da seção 8 — ou entrou nela no mesmo PR?
- [ ] Nenhum destino remoto, `localStorage` de log ou exportação automática?
- [ ] O destino por ambiente é uma entrada da tabela, e `production` não tem `debug`?
- [ ] O diagnóstico exportado não tem segredo nem dado que identifique a pessoa?
- [ ] O buffer continua circular, limitado e confinado numa fábrica com dono?
- [ ] Os testes da seção 10 continuam passando?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Porta fina `LogRecorder` sobre o `console` e o buffer | `console.*` direto nos módulos | vocabulário único, ponto único de máscara e de teste, domínio puro |
| **`ActionId` explícito** por gesto, enviado como `X-Request-Id` | contexto ambiente; só identificar por requisição | o navegador não tem contexto assíncrono ambiente; verificado que o servidor recebe o mesmo identificador |
| `sessionId` acrescentado a toda linha pelo adaptador | passado por quem registra | ninguém precisa lembrar; agrupa as ações de uma sessão |
| **Máscara por nome de campo** (principal) mais **varredura por padrão** (rede) | só uma das duas | o nome cobre o que foi registrado com nome; o padrão cobre o que escapou — e tem limite declarado (`password=` solto) |
| `singleLine`: caractere de controle vira `_` | aceitar o texto como veio | injeção de log no diagnóstico exportado |
| Diagnóstico **exportado pela pessoa**, em vez de relatório automático | serviço de relatório de erro, *analytics* | sem servidor nosso, e sem decisão registrada para exportar dado |
| Buffer **circular em memória**, `BUFFER_CAPACITY_LINES` = 500 de partida | arquivo; `localStorage`; buffer sem teto | `localStorage` é legível por qualquer script da origem, e um buffer sem teto pesa a página |
| Console de **produção só com `warn` e acima**; buffer com `info` e acima | tudo no console | o console da pessoa não é lugar de ruído; o diagnóstico precisa do `info` |
| Destino por **tabela por ambiente** na composição | `if (import.meta.env.DEV)` no código | uma decisão, num lugar, testável |
| Nível **vindo da categoria do erro** | nível escolhido por quem registra | consistência; o `error` recuperável vira fadiga de alerta |
| Sem *health check* nem *polling*; `app.started` e `app.config_invalid` no lugar | consultar a API em intervalo | nada consulta o aplicativo; a disponibilidade aparece na primeira operação |
| `web-vitals` só para o log **local**, se adotado | enviar a um serviço | a telemetria externa é recusada |
| Cabeçalho do diagnóstico com **fuso e idioma**, sem `User-Agent` | incluir o navegador completo | o fuso importa para datas; o `User-Agent` identifica sem ajudar tanto |

---

**[Assincronia ←](ASSINCRONIA.md)**
