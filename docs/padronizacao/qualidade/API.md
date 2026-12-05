[← Índice](../../PADRONIZACAO_INDEX.md) · [← ESTRUTURA.md](../fundamentos/ESTRUTURA.md)

# API — Contrato do Cliente REST

> **Escopo**: o contrato entre este front-end e a **API REST** de cenas, produções
> e etapas: o que o cliente espera, como monta e envia cada requisição, como
> traduz cada resposta e como o contrato é testado. A API é o `json-server` do
> desafio (um servidor de **desenvolvimento**, sem validação nem autenticação), e
> este documento é escrito para que ela possa ser **trocada** por um servidor
> real sem mexer em nada além de `infrastructure/`. Ver
> [Particularidades do `fetch` e do `json-server`](#particularidades-do-fetch-e-do-json-server).
>
> **Nota sobre exemplos**: os trechos de código e payloads abaixo são
> ilustrativos — a regra normativa é o texto conceitual, não os nomes exatos de
> rota ou tipo. **Todo comportamento do `json-server` citado foi verificado em
> execução** (versão 0.17.4), e as verificações estão listadas nas seções onde
> importam. O **código** é em inglês; **comentários e documentação** são em
> português.
>
> **Documentos relacionados**: [`VALIDACAO.md`](VALIDACAO.md),
> [`ERROS.md`](ERROS.md), [`PERFORMANCE.md`](PERFORMANCE.md) e
> [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md).

Define a superfície única de comunicação do cliente: REST, rotas e códigos de
status, base e versão, tradução de erro, pipeline da requisição, fronteira de
tipos, serialização determinística, paginação, concorrência e idempotência,
contrato e testes de contrato.

---

## Particularidades do `fetch` e do `json-server`

| Tema | Regra neste projeto |
|---|---|
| Erro de status | `fetch` **resolve** a promessa em 4xx/5xx e só **rejeita** em falha de rede: a resposta é sempre inspecionada ([`ERROS.md`](ERROS.md)) |
| Corpo de erro | no `json-server`, o 404 devolve `{}` em JSON, mas um **400 e um 500 devolvem HTML**: o cliente **nunca** assume JSON na resposta de erro |
| Corpo de erro vaza | o 500 do `json-server` traz a pilha e **caminhos de arquivo** do servidor: o corpo de erro **não** vai à tela nem ao log |
| Verbos | `PATCH` mescla; **`PUT` substitui o registro inteiro** (verificado: sobrou só `title` e `id`); `POST` em `/scenes/:id` é **404** |
| Conflito | o `json-server` **não detecta** conflito: a última gravação vence |
| Id criado | sem `id` no corpo, o servidor gera **texto** (`"M2Rtau7"`); com `id` repetido, responde **500** |
| Paginação | `_page`, `_limit`, `_sort`, `_order` (inclusive vários campos); resposta com `X-Total-Count` e `Link` |
| Escolha de campos | **`_fields` não existe**: a projeção é feita pelo cliente, na leitura |
| CORS | o preflight com `X-Request-Id` e `PATCH` é permitido; a origem do desenvolvimento é aceita |
| Correlação | o servidor **não devolve** `X-Request-Id`: a correlação existe só nos logs do cliente |
| Autenticação | **fora de escopo** (ver [seção 10](#10-autenticação-autorização-e-fronteira)) |
| Cancelamento | `AbortController` e `AbortSignal.timeout`/`any` (verificados, inclusive no ambiente de teste) |
| Serialização | `JSON`, em UTF-8, lido como `unknown` e validado ([`VALIDACAO.md`](VALIDACAO.md)) |

---

## 1. REST Puro como Superfície Única

O cliente fala com o servidor por **uma única superfície**: a API REST, e
**somente** a partir de `infrastructure/http`. Não há atalho: nenhum componente,
hook ou caso de uso chama `fetch`, monta URL ou conhece uma rota
([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)).

**Recursos** (substantivos, plural, em inglês, como já são no servidor):

```text
GET    /productions                 ← cada produção traz as suas etapas (`steps`), em ordem de fluxo
GET    /scenes?productionId=…&step=N&_sort=position,id&_order=asc,asc&_page=P&_limit=L
GET    /scenes?productionId=…&_page=1&_limit=1      ← só conta: o total vem no cabeçalho
GET    /scenes/{id}
POST   /scenes                      ← cria uma cena (o id é gerado pelo cliente)
PATCH  /scenes/{id}                 ← edita, move e reordena (valores absolutos)
```

```text
ERRADO
POST   /scenes/{id}                 ← o servidor responde 404 (o código inicial gravava assim)
PUT    /scenes/{id}                 ← substitui o registro inteiro e apaga o que o corpo não traz
GET    /scenes                      ← a tabela inteira, sem limite (o código inicial)
GET    /scenes/update?id=…          ← verbo na rota, e GET que altera estado
```

### Mapa do código inicial para o contrato

| Código inicial | Contrato | Mudança |
|---|---|---|
| `POST /scenes/{id}` ao salvar (404 no servidor) | `PATCH /scenes/{id}` | o verbo certo; só os campos que mudam |
| `GET /scenes` (a tabela inteira) | `GET /scenes?step=N&_page&_limit` por coluna | paginado, com total no cabeçalho ([`PERFORMANCE.md`](PERFORMANCE.md#2-listas-limitadas)) |
| mover só no estado local, sem chamar a API | `PATCH /scenes/{id}` com `step` e `position` | o movimento persiste |
| `columnId` no corpo | removido | redundante com `step`, e incorreto em 95 de 100 cenas |
| `version: Math.random()` no corpo | removido | não tinha significado ([seção 11](#11-concorrência-idempotência-e-conflitos)) |
| — | `POST /scenes` | criar cena |
| — | `PATCH` de `position` **só na cena movida** | reordenar |

**Alterações nos dados de partida** (`data/api.json`), já feitas: cada cena ganha
`position` (a ordem na coluna), `createdAt` e `updatedAt` (os carimbos do sistema;
a cena que já tinha `updatedAt` o mantém nos dois, e as demais recebem o mesmo
instante fixo); saem `columnId`, `recordDate` e `version`. Cada cena ganha também
`productionId`, a produção a que pertence: as 100 cenas dos dados de partida
pertencem à produção `1`, "Renascer".

**As etapas são da produção.** O arquivo tem duas coleções, `productions` e
`scenes`, e cada produção traz embutida a lista `steps`, de objetos
`{ id, label, description }`: **a ordem da lista é a ordem do fluxo**, e o `id`
é único só dentro da produção. A cena guarda em `step` o `id` da etapa (e não a
posição dela na lista), o que deixa reordenar ou acrescentar etapas sem
reescrever as cenas. O `id` da etapa é um **número inteiro de 1 em diante**, e
não texto como os demais ids: é uma exceção deliberada, já que a etapa nunca é
um recurso próprio e só existe dentro da produção. A produção ainda guarda um
`author`, que o cliente ignora. Sai a coleção `steps` do topo do arquivo, que
valia para todas as produções.

A `position` é uma **chave de ordem com espaçamento**, e não um índice: a seed usa
1024, 2048, 3072… em cada coluna, na ordem atual do arquivo. Soltar uma cena entre
duas vizinhas grava o ponto médio entre as posições delas, e soltá-la no fim da
coluna grava a última mais 1024. Todo movimento ou reordenação é, portanto, **uma
escrita só**: o servidor não tem transação, e um índice denso exigiria reescrever
todas as cenas seguintes, deixando a coluna inconsistente se uma das escritas
falhasse. Quando não cabe um inteiro entre as vizinhas, a coluna é renumerada.
É uma **mudança de dados e de contrato**, decidida em
[`DECISOES.md`](../fundamentos/DECISOES.md).

**Consequência:** cada operação nova é contrato a manter, testar e documentar —
adicionar uma rota é assumir um compromisso, e o servidor pode ser trocado.

---

## 2. Base e Versão do Contrato

A **base** da API vem do ambiente (`VITE_API_URL`), lida **uma vez** em
`composition/environment/readEnvironment.ts` e validada na inicialização — URL
ausente ou malformada impede a inicialização com uma tela de configuração
incorreta ([`VALIDACAO.md`](VALIDACAO.md#2-pontos-de-entrada-externa)).

```text
VITE_API_URL=http://localhost:3001            ← desenvolvimento (json-server)
VITE_API_URL=https://api.exemplo.com/v1       ← um servidor versionado, se um dia existir
```

- **A versão vive só na base**, nunca em constante do cliente nem espalhada nas
  rotas: o cliente chama `/scenes`, e quem aponta para `/v1` ou `/v2` é a
  configuração. Trocar de versão é trocar a variável de ambiente.
- **Rotas são relativas à base**, montadas com `URL` e `URLSearchParams` (que
  codificam os valores), **nunca** por concatenação de texto.
- **O cliente declara o que espera**: o conjunto de campos que lê (seção 5) é o
  contrato. Uma versão do servidor que remova um campo obrigatório vira
  `MalformedResponse` — visível, e não um `undefined` silencioso na tela.

### O Que é Mudança Quebradora (para o cliente)

| Mudança no servidor | Quebra o cliente? | Como o cliente reage |
|---|---|---|
| Remover ou renomear campo que a leitura exige | **Sim** | `MalformedResponse`, com o nome do campo no log |
| Mudar tipo de campo (texto → número) | **Sim** | `MalformedResponse` |
| Mudar o status de um caso (409 → 422) | **Sim** | outra categoria de erro (seção 3) |
| Acrescentar campo novo na resposta | Não | ignorado ([`VALIDACAO.md`](VALIDACAO.md#9-nunca-confie-no-que-veio-de-fora)) |
| Acrescentar rota ou parâmetro opcional | Não | — |

**Por quê:** o cliente não acompanha a implantação do servidor — o que muda em
silêncio quebra em produção. A leitura estrita dos campos que o cliente usa
transforma uma quebra silenciosa em falha tratada.

---

## 3. Erro: Como o Cliente Traduz Cada Resposta

O servidor do desafio **não** devolve um corpo de erro padronizado: o 404 traz
`{}`, e o 400 e o 500 trazem **HTML**. Por isso o cliente **não depende do
corpo** para decidir o que aconteceu — decide pelo **status**, e só lê o corpo
quando o servidor declara um formato conhecido.

### Mapeamento status → erro de domínio

O mapeamento é **único e centralizado** (`failureByStatus`, em
`infrastructure/http`), nunca decidido dentro de cada adaptador
([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md), nível 7):

| Resposta | Erro de domínio | Categoria | Observação |
|---|---|---|---|
| rede indisponível, `TimeoutError` | `NetworkFailure` | `integration` | `fetch` rejeitou; **repetível** |
| 400 | `ValidationError` | `validation` | com `fieldErrors` **só** se o corpo for `application/problem+json` |
| 404 | `SceneNotFound` / `ProductionNotFound` | `not-found` | a rota diz qual recurso |
| 409 | `VersionConflict` | `conflict` | recarregar os dados |
| 422 | `RejectedByServer` | `rule-violation` | o servidor recusou uma regra de negócio |
| 401, 403 | `UnexpectedStatus` | `integration` | fora de escopo ([seção 10](#10-autenticação-autorização-e-fronteira)) |
| 5xx e qualquer outro | `UnexpectedStatus` | `integration` | **sem** o corpo na mensagem; repetível |
| 2xx com corpo que não é o esperado | `MalformedResponse` | `integration` | o corpo não é tipo do domínio ([`VALIDACAO.md`](VALIDACAO.md#9-nunca-confie-no-que-veio-de-fora)) |
| `AbortError` (cancelado por quem pediu) | — | — | **não é falha** ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)) |

```ts
// CORRETO — o status decide; o corpo de erro não é lido nem assumido como JSON
// infrastructure/http/failureByStatus.ts → Map status → fábrica do erro

// ERRADO — assumir JSON na resposta de erro: o 400 e o 500 do servidor são HTML
const body = await response.json();          // lança SyntaxError em "<!DOCTYPE html>…"
setMessage(body.message);
```

### O corpo de erro nunca vai à tela nem ao log

Verificado: o 500 do `json-server` (um `POST` com id repetido) devolve `Error:
Insert failed, duplicate id` seguido da **pilha, com caminhos de arquivo do
servidor**. Mostrar ou registrar isso vaza a estrutura interna do servidor. A
regra é a de [`ERROS.md`](ERROS.md#4-nunca-descarte-a-informação-original): o log
leva **método, caminho, status e código**, e a tela mostra a `message` escrita
**onde o erro nasce**.

### Quando o servidor declara um formato de erro

Um servidor real pode responder `application/problem+json` (RFC 7807). O cliente
**aproveita** isso, de forma tolerante: se o `Content-Type` **declarar** esse
formato **e** o corpo tiver a forma esperada, o `type` (o código do servidor) e
o `errors` (campo → mensagens) entram no erro de domínio. **Qualquer outra
coisa** — HTML, texto, JSON de outra forma — é ignorada, e o erro sai só pelo
status. Esse leitor tolerante é uma função própria (`problemFromJson`), em
`infrastructure/http`.

**Por quê:** enquanto o tratamento depender do texto da resposta, o cliente é
obrigado a interpretar o que o servidor escreveu — e dois servidores escrevem
diferente. O contrato de status único é o que permite tratar a falha **sem**
interpretar texto.

---

## 4. Pipeline da Requisição

Toda requisição atravessa uma cadeia de passos de responsabilidade única,
**nesta ordem** — a ordem é parte do contrato, não detalhe de implementação
([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md), nível 6). O pipeline vive num
lugar só, `infrastructure/http/pipeline`, e cada passo é uma função em arquivo
próprio, numa subpasta por etapa. `createHttpClient.ts` só declara a ordem, e os
dois ramos (com resposta e sem resposta) são `onResponse.ts` e `onNoResponse.ts`.

| # | Passo | O que faz | Por que nesta posição |
|---|---|---|---|
| 1 | **Montar a requisição** | base + rota + parâmetros (`URL`/`URLSearchParams`), verbo, corpo vindo de um `*ToJson` | nada abaixo constrói texto de URL à mão |
| 2 | **Cabeçalhos** | `Accept: application/json`; `Content-Type: application/json` **só** com corpo; `X-Request-Id` = o identificador da ação do usuário | a correlação nasce antes de qualquer envio |
| 3 | **Sinal** | combina o cancelamento de quem pediu com `AbortSignal.timeout` (`AbortSignal.any`) | toda chamada tem prazo e é cancelável |
| 4 | **Enviar** | `fetch`, com `credentials: 'omit'` | o único ponto que toca a rede |
| 5 | **Classificar** | status → erro de domínio (seção 3) | decide **antes** de olhar o corpo |
| 6 | **Ler o corpo** | só em sucesso e só se o `Content-Type` for JSON; resultado como `unknown` | nunca `as Tipo` ([`VALIDACAO.md`](VALIDACAO.md#4-ponto-único-na-interface)) |
| 7 | **Registrar a conclusão** | evento `http.request_completed` (houve resposta, qualquer que seja o status: método, caminho, status, duração, `actionId`) e `http.request_failed` (sem resposta: rede ou prazo; ou com resposta de sucesso cujo corpo não é JSON, que registra os dois, nesta ordem) — [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md#8-eventos-que-o-sistema-registra) | o único lugar que mede e registra a requisição |

```ts
// infrastructure/http/pipeline/createHttpClient.ts — a ordem é declarada uma vez
// (esboço; cada passo é uma função em arquivo próprio e o conjunto é testado como contrato)
const steps = [buildRequest, withHeaders, withSignal, send, classify, readBody, logCompletion];
```

**Regras:**

- **Um passo faz uma coisa**; se dois comportamentos são independentes, são dois
  passos.
- **Nenhum passo decide regra de negócio**: o pipeline trata fronteira (montar,
  enviar, classificar, medir), e a regra fica no caso de uso.
- **O `X-Request-Id` é o identificador da ação** (`ActionId`, um UUID gerado pela
  camada de aplicação — [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)), e
  **toda** requisição o envia, para que o log do cliente e o do servidor possam
  ser ligados. O `json-server` **não o devolve** (verificado), e o cliente **não
  depende** de que volte.
- **O cabeçalho personalizado exige que o servidor o permita (CORS).** O preflight
  do `json-server` com `x-request-id` e `PATCH` foi verificado e é permitido; um
  servidor real precisa liberar o mesmo cabeçalho, e isso é parte do contrato.
- **Duração com `performance.now()`**, e não com a diferença de `Date.now()`
  ([`VALORES.md`](../codigo/VALORES.md#5-relógio--dois-propósitos-dois-relógios)).
- **O pipeline nunca lança.** Toda saída é `Result`; a única exceção possível —
  um bug — chega à última rede ([`ERROS.md`](ERROS.md#3-proibição-de-captura-genérica--e-as-duas-portas-de-conversão)).
- **Ordem trocada é mudança revisada**: classificar o status depois de ler o corpo
  faz um 500 em HTML cair como erro de sintaxe. Um teste do pipeline inteiro
  fixa a ordem ([seção 12](#12-contrato-e-testes-de-contrato)).

---

## 5. Fronteira de Tipos: JSON ⇄ Domínio

O cliente nunca trata o JSON do servidor como tipo do domínio, e nunca envia o
tipo do domínio direto como JSON. Há **um tipo de fronteira por operação**, e é
o adaptador que o monta e o lê.

```ts
// CORRETO — a borda de entrada lê `unknown` e devolve o tipo do domínio, ou o erro
// infrastructure/scene/sceneFromJson.ts → (body: unknown) => Result<Scene, MalformedResponse>

// CORRETO — a borda de saída monta só o que a operação envia
// infrastructure/scene/sceneToPatchJson.ts → (changes: SceneChanges) => ScenePatchPayload

// ERRADO — o objeto do domínio serializado direto, com tudo que ele tem
await fetch(url, { method: 'PATCH', body: JSON.stringify({ ...scene, version: Math.random() }) });
```

### Quem é fronteira, quem é interno

| Tipo | Onde vive | Exemplo |
|---|---|---|
| `*Payload` (corpo de requisição) | `infrastructure/{conceito}/` | `ScenePatchPayload`, `SceneCreatePayload` |
| JSON de resposta | **`unknown`** até a leitura | o resultado de `response.json()` |
| Tipo do domínio | `domain/` | `Scene`, `Production` |
| Comando | `application/` | `MoveSceneCommand`, `UpdateSceneCommand` |

**Regras da fronteira:**

1. **Um tipo de corpo por operação**: criar envia o conjunto completo de campos
   da cena nova; editar e mover enviam **só** o que muda; reordenar envia só
   `position`. Não existe um "payload de cena" genérico reaproveitado.
2. **Só o que a operação precisa.** O corpo de um `PATCH` nunca leva o objeto
   inteiro: leva os campos alterados — o que também evita reenviar um campo
   velho do estado local.
3. **A entrada nunca monta domínio direto.** O corpo chega como `unknown`, é lido
   por `*FromJson` e só então vira `Scene` ([`VALIDACAO.md`](VALIDACAO.md#9-nunca-confie-no-que-veio-de-fora)).
4. **Nada de vazamento interno**: campo que a tela não usa (`columnId`) não entra
   no estado só porque o servidor o devolveu.
5. **A interface não monta corpo.** O componente entrega um **comando**
   (`MoveSceneCommand`); o adaptador decide o verbo, a rota e o corpo
   ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#8-nenhum-tipo-interno-cruza-fronteiras-sem-validação)).

**Por quê:** o tipo do domínio muda com a regra de negócio; o contrato da API
muda com a versão. Quando os dois são o mesmo tipo, toda mudança interna vira
mudança de contrato involuntária.

---

## 6. Serialização Determinística

JSON é o formato. **A mesma convenção em toda chamada**, definida numa peça só
por tipo, nunca decidida em cada adaptador.

| Dado | Formato no contrato | Tipo no domínio |
|---|---|---|
| Id (`id`, `productionId`) | **texto** (`"2"`, `"M2Rtau7"`, UUID) | `SceneId`, `ProductionId` |
| `step` | inteiro de 1 a 5 | `StepId` |
| `position` | inteiro ≥ 0, chave de ordem dentro da coluna (com espaçamento; não é índice) | `Position` |
| `episode` | **texto** de um inteiro positivo (`"10"`) | `EpisodeNumber` |
| `createdAt`, `updatedAt` | ISO-8601 em UTC, com milissegundos e `Z`, **ou ausente/`null`** (a cena nunca carimbada) | `Stamp` (`recordedStamp` ou o Null Object `unrecordedStamp`) |
| Texto (`title`, `description`, `recordLocation`) | UTF-8, sem normalização do servidor | `SceneTitle`, … |

- **Nomes em camelCase**, como já são.
- **Datas** nunca em formato local e nunca com fuso implícito
  ([`VALORES.md`](../codigo/VALORES.md#1-datas-e-horas)).
- **Os carimbos são do sistema.** O cliente envia o `updatedAt`, vindo da
  `InstantSource`, a cada atualização, e **nunca** o `createdAt`: o servidor o
  guarda, e ele não muda. Nenhum formulário os carrega. O `recordDate` do código
  inicial não é lido nem enviado: era a marcação de criação deixada aberta à
  edição, e o campo é ignorado como qualquer outro desconhecido.
- **Ausente e `null` significam o mesmo**: "nunca carimbada". O servidor aceita
  `null` (verificado), e o cliente o lê como o Null Object. **Para não mexer** num
  campo, o `PATCH` omite o campo.
- **Campo desconhecido na resposta é ignorado**; campo obrigatório ausente ou
  de tipo errado é `MalformedResponse`. **Na saída**, só os campos conhecidos.
- **Coleção sempre como array**, mesmo vazia: a página fora do intervalo devolve
  `[]` (verificado), e isso é a **lista vazia**, e não um erro.
- **A ordem das chaves do corpo não importa** para o servidor, mas o adaptador
  monta sempre na mesma ordem, para que duas requisições iguais tenham o mesmo
  corpo (e um teste possa compará-lo).
- **Número em ponto flutuante não aparece no contrato**: não há dinheiro nem
  fração. (O `version` fracionário do código inicial era ruído, e sai.)

**Por quê:** "determinística" é o que permite ao teste comparar uma requisição
esperada com a enviada sem falsos positivos, e ao leitor saber o formato de cada
campo sem abrir o adaptador.

---

## 7. O Cliente É Sem Estado de Sessão

O cliente não guarda sessão nem credencial: toda informação necessária para uma
requisição vem **na própria requisição**.

- **`credentials: 'omit'`** em toda chamada: nenhum cookie é enviado ou aceito. O
  `json-server` responde `Access-Control-Allow-Credentials: true` (verificado),
  mas o cliente **não** o usa — a ausência de credencial é explícita, e não um
  padrão herdado.
- **Nenhum estado de rede em módulo**: nenhuma "última resposta", nenhum token em
  variável global. O estado do quadro mora no reducer; o que é do servidor
  é buscado de novo ([`PERFORMANCE.md`](PERFORMANCE.md#5-cache-de-dados-no-cliente--recusado-de-propósito)).
- **A base e o ambiente chegam por parâmetro**, e não por importação direta de um
  módulo com efeito ao carregar
  ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#7-raiz-de-composição-única)).
- **Qualquer instância do servidor atende qualquer requisição**: o cliente não
  depende de afinidade com um servidor específico.

**Por quê:** estado de sessão guardado no cliente sem dono é a fonte clássica de
requisições que "funcionam na minha máquina": o que a resposta devolve depende de
um histórico invisível.

---

## 8. Verbos, Recursos e Códigos de Status

| Verbo | Uso neste cliente | Sucesso |
|---|---|---|
| `GET` | leitura, **sem efeito colateral** | 200 |
| `POST` | **criar** uma cena | 201 |
| `PATCH` | editar, mover e reordenar (valores **absolutos**) | 200 |
| `PUT` | **não é usado**: substitui o registro inteiro (verificado) | — |
| `DELETE` | **não usado** neste cliente | — |

| Situação | Status esperado | Erro de domínio |
|---|---|---|
| Leitura OK | 200 | — |
| Criação OK | 201 | — |
| Edição/movimento OK | 200 | — |
| Corpo malformado ou campo inválido | 400 | `validation` |
| Cena ou produção inexistente | 404 | `not-found` |
| Rota inexistente | 404 | `UnexpectedStatus` (é erro de configuração, não de cena) |
| Conflito (versão, id duplicado em um servidor real) | 409 | `conflict` |
| Regra de negócio recusada pelo servidor | 422 | `rule-violation` |
| Falha do servidor | 5xx | `integration` |

**Regras:**

- **`GET` nunca altera estado**, e o cliente nunca usa `GET` para gravar.
- **Nunca `PUT` para edição parcial.** Verificado: um `PUT` com `{"title":"…"}`
  deixa o registro só com `title` e `id` — **apaga** `step`, `episode`,
  `recordLocation` e o resto. A edição é `PATCH`.
- **Nunca `POST` em rota de item** (`/scenes/{id}`): é `404`. Quem criou o bug no
  código inicial foi exatamente isso.
- **A criação responde 201, e o cliente usa o corpo da resposta**, não o que
  enviou: o que o servidor confirmou é o que a tela passa a mostrar.
- **O `404` de uma cena** vira `SceneNotFound` e **recarrega** a coluna
  (`reloadsData`): a cena sumiu do servidor, e a tela estava velha.
- **Dado sensível não vai na URL.** Não há hoje; vale para o dia em que houver
  (token e identificador pessoal vão em cabeçalho ou corpo, nunca em consulta).

---

## 9. Paginação, Filtros e Ordenação

Nenhuma listagem é pedida sem limite — o código inicial buscava a tabela inteira
([`PERFORMANCE.md`](PERFORMANCE.md#2-listas-limitadas)). **Cada coluna pede a sua
página.**

```text
GET /scenes?productionId=1&step=2&_sort=position,id&_order=asc,asc&_page=1&_limit=20
```

| Parâmetro | Significado | Regra |
|---|---|---|
| `productionId` | a produção do quadro | sempre enviado: cada quadro só pede as cenas da sua produção |
| `step` | a coluna | `1` a `5` |
| `_page` | a página, **base 1** | começa em 1 |
| `_limit` | tamanho da página | padrão **20**, teto **100**; acima do teto, o cliente recusa antes de enviar |
| `_sort`, `_order` | ordenação | `position,id` crescente: **desempate por `id`** |

- **A ordenação sempre desempata por `id`.** Sem o desempate, duas cenas com a
  mesma `position` podem trocar de lugar entre duas consultas, e a paginação
  pula ou repete itens (verificado que o servidor aceita ordenação por vários
  campos).
- **O total vem no cabeçalho `X-Total-Count`**, exposto ao navegador pelo servidor
  (`Access-Control-Expose-Headers`, verificado). O contador da coluna usa esse
  número **sem carregar os itens**.
- **Sem `_limit`, o servidor devolve 10** (verificado, para `_page=1`): o cliente
  **sempre** envia o limite, para nunca depender do padrão do servidor.
- **A página fora do intervalo devolve `[]`** — é fim da lista, e não erro.
- **O tamanho acima do teto é erro do cliente**, e não um corte silencioso: o
  parâmetro é lido e recusado antes de ser enviado
  ([`VALIDACAO.md`](VALIDACAO.md#2-pontos-de-entrada-externa)).
- **Ordenação é um conjunto fechado**: o cliente nunca monta `_sort` a partir de
  texto livre; os campos ordenáveis são uma união literal.
- **A ordem é dado do servidor** (`position`), e não é refeita no cliente a cada
  render ([`PERFORMANCE.md`](PERFORMANCE.md#4-estruturas-de-busca)).
- **`_fields` não existe** (verificado): a projeção é feita na leitura
  (`sceneFromJson`), e não pedida ao servidor.

**Por quê:** ordenação é obrigatória junto da paginação. Paginar sobre resultado
sem ordem determinística pula e repete itens entre páginas — não é detalhe, é
página incorreta entregue com sucesso.

---

## 10. Autenticação, Autorização e Fronteira

**Fora de escopo deste projeto.** O servidor do desafio é um servidor de
desenvolvimento, **aberto**, sem autenticação nem autorização — e isso é um
**risco registrado**, não uma decisão de design. Em um servidor real, os
direitos de leitura e de escrita seriam verificados lá; o cliente nunca é a
barreira de segurança.

No PR, o item é listado como **recomendação**, com o que passa a valer no dia em
que a autenticação existir — estas regras são mantidas aqui como contrato futuro:

- **Token no cabeçalho `Authorization: Bearer`**, nunca em consulta de URL
  (a URL vaza em log, histórico e cabeçalho de referência).
- **`credentials`** passa a ser decisão explícita (cookie de sessão ou não), e
  deixa de ser `'omit'` só se a decisão for registrada.
- **401 e 403 ganham erros próprios** (`Unauthorized`, `Forbidden`), com o
  tratamento da categoria: hoje caem em `UnexpectedStatus`.
- **O token nunca vai ao log nem à tela**, e a máscara por nome de campo o cobre
  ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)).
- **Armazenar um token no navegador é decisão de segurança**, com os riscos
  declarados em [`SEGURANCA.md`](SEGURANCA.md).

### Um conjunto de dados, nenhum usuário — limitação do desenho

**O desenho serve a um único conjunto de dados, compartilhado.** O `data/api.json`
tem produções e cenas, **sem campo de dono**, e o aplicativo não conhece a noção de
usuário: quem o abre vê e altera as mesmas cenas, e duas pessoas ao mesmo tempo
editam o mesmo quadro (a última escrita vence — o servidor não detecta conflito).

- **Onde os dados vivem:** no arquivo `data/api.json`, gravado pelo `json-server`.
  **Verificado:** uma cena criada por `POST` aparece no arquivo e **continua lá**
  depois de reiniciar o servidor. Os dados **não** vivem só em memória; só os
  **testes** usam uma cópia em memória ([`TESTES.md`](TESTES.md#4-o-servidor-real-em-testes-de-integração)).
- **Dar a cada pessoa o seu próprio quadro, de forma independente, exige uma
  camada de sessões de verdade**: identidade autenticada no servidor, dono gravado
  em cada cena e **conferido pelo servidor** a cada requisição. Um `userId` enviado
  pelo cliente (`?userId=…`) apenas **organiza a visão** — qualquer pessoa troca o
  valor e lê ou grava os dados de outra —, e por isso **não** é isolamento.
- **O que o desenho já prepara:** só o adaptador HTTP conhece a URL e os parâmetros,
  então acrescentar o dono é uma mudança nele e num tipo do domínio, sem tocar na
  tela.
- **Aceito como limitação** em [`DECISOES.md`](../fundamentos/DECISOES.md#8-limitações-conhecidas-do-desenho)
  e declarado no PR.

**Por quê:** a fronteira é onde segurança vira comportamento observável. Se cada
adaptador improvisar sua resposta a 401, a tela precisa improvisar junto — e
improviso em autenticação é falha.

---

## 11. Concorrência, Idempotência e Conflitos

**O `json-server` não detecta conflito.** Verificado: duas gravações no mesmo
registro não geram `409`, e a **última vence**. O contrato do cliente prevê o
`409` (`VersionConflict`), mas **só um servidor real o produz**; contra o servidor
do desafio ele nunca ocorre. Esse é um limite declarado, e não um defeito do
cliente.

**Idempotência por verbo:**

| Verbo | Repetir a mesma chamada | Consequência neste cliente |
|---|---|---|
| `GET` | idempotente | retentativa é segura (limitada — [`PERFORMANCE.md`](PERFORMANCE.md#9-timeouts-e-limites)) |
| `PATCH` com valores **absolutos** (`step: 3`, `position: 0`) | idempotente **no efeito** | repetir não muda o resultado final; **mesmo assim**, a escrita nunca é repetida sozinha |
| `POST` (criar) | **não idempotente** | repetir cria outra cena — por isso o **id é gerado pelo cliente** |

- **O `PATCH` descreve estado final, nunca delta.** "Mover para a etapa 3" é
  `step: 3`; "avançar uma etapa" **não** existe no contrato — um delta repetido
  avançaria duas vezes.
- **O id da cena criada é gerado pelo cliente** (`IdSource`, um UUID), e enviado
  no `POST`. Assim: (a) a lista tem uma `key` estável **antes** da confirmação;
  (b) uma nova tentativa com o **mesmo** id é detectável — o servidor recusa o
  duplicado (verificado: o `json-server` responde `500`; um servidor real deveria
  responder `409`), e o cliente trata a recusa como "já criada" e **recarrega** a
  coluna.
- **A escrita nunca é repetida automaticamente**; quem decide tentar de novo é a
  pessoa ([`ERROS.md`](ERROS.md)).
- **Reordenar não é atômico.** O servidor **não tem operação em lote** nem
  transação: mover uma cena de uma posição para outra altera as posições de **várias**
  cenas, e cada uma é um `PATCH`. Uma falha no meio deixa a coluna **parcialmente**
  alterada. A regra: após **qualquer** falha de reordenação, a coluna é
  **recarregada** (`reloadsData`) em vez de adivinhada, e a atualização otimista
  só vale com esse desfecho garantido
  ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)).
- **Resposta velha não sobrescreve a nova**: cada carga cancela a anterior
  (`AbortController`).

**Por quê:** a pergunta não é *se* vai haver escrita concorrente, é o que o
cliente mostra quando houver. Mostrar como salvo o que o servidor recusou, ou
manter na tela um quadro que o servidor já mudou, é a pior resposta: a pessoa
age sobre um estado que não existe.

---

## 12. Contrato e Testes de Contrato

Como a API é a **única** fronteira do cliente, **o contrato dela é artefato de
primeira classe**, não consequência do código:

1. **Teste de contrato cobre verbo, rota, status e corpo** de cada operação, contra
   o **servidor real em processo** ([`TESTES.md`](TESTES.md#4-o-servidor-real-em-testes-de-integração)).
   Um `fetch` simulado não reprova o verbo errado; o servidor de verdade, sim.
2. **A mesma suíte de contrato roda contra o fake e contra o adaptador real**
   (`sceneGatewayContract`), de modo que o fake nunca diverge
   ([`TESTES.md`](TESTES.md#12-fake-mock-ou-servidor-real--qual-substituto-em-qual-fronteira)).
3. **Toda mudança de formato vem com teste de contrato atualizado no mesmo PR.**
4. **O contrato do servidor é derivado do servidor.** O `json-server` não tem
   especificação. Se um servidor real passar a existir, **a especificação dele
   (OpenAPI) é a fonte**, e os tipos de fronteira podem ser **gerados** a partir
   dela (por exemplo, com `openapi-typescript`) — nunca editados à mão, e a adoção é
   decisão registrada em [`DECISOES.md`](../fundamentos/DECISOES.md).
5. **Casos obrigatórios de contrato**, derivados dos defeitos do código inicial:
   - **editar uma cena existente** envia `PATCH` e o servidor guarda a mudança;
   - **editar uma cena inexistente** devolve `failure(SceneNotFound)`, e o estado
     da tela não muda;
   - **servidor fora do ar** (encerrado antes da chamada) devolve
     `failure(NetworkFailure)`, e **não lança**;
   - **resposta lenta além do prazo** devolve `failure(NetworkFailure)` (o teste
     atrasa a resposta);
   - **resposta de erro em HTML** (um 500) devolve `failure(UnexpectedStatus)`,
     e o corpo **não** aparece na mensagem nem no log;
   - **resposta com `step: 99`** devolve `failure(MalformedResponse)`;
   - **cada coluna é pedida com `step`, `_limit` e ordenação por `position,id`**,
     e o total vem de `X-Total-Count`;
   - **toda requisição envia `X-Request-Id` igual ao identificador da ação** (o
     servidor de teste registra os cabeçalhos recebidos);
   - **nenhuma requisição usa `PUT`**, e nenhuma usa `POST` em rota de item;
   - **mover e reordenar persistem**: recarregar devolve a cena na etapa e na
     posição novas;
   - **a ordem do pipeline** (seção 4) está fixada por um teste do conjunto.

**Por quê:** quem consome não lê a implementação. Sem contrato verificado, a
única forma de descobrir o formato é chamar o servidor em produção — que é
exatamente o custo que esta padronização existe para eliminar.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| `fetch` fora de `infrastructure/http` | todo acesso à rede passa pelo `httpClient` (seção 1) |
| `POST /scenes/{id}` para editar (o código inicial) | `PATCH /scenes/{id}` (seção 8) |
| `PUT` para edição parcial | `PATCH`: `PUT` apaga o que o corpo não traz (seção 8) |
| `GET /scenes` sem limite | `step`, `_page` e `_limit` por coluna (seção 9) |
| Concatenar a URL com texto | `URL` e `URLSearchParams` (seção 2) |
| Assumir JSON na resposta de erro | decidir pelo status; ler o corpo só se o `Content-Type` declarar `problem+json` (seção 3) |
| Mostrar ou registrar o corpo de erro | método, caminho, status e código (seção 3) |
| Enviar o objeto do domínio inteiro, com `version: Math.random()` | só os campos que mudam, via `*ToPatchJson` (seção 5) |
| Tratar o JSON como tipo do domínio (`as Scene[]`) | `*FromJson` lê `unknown` e devolve `Result` (seção 5) |
| O componente montar o corpo ou escolher o verbo | o componente entrega um comando; o adaptador decide (seção 5) |
| Versão da API espalhada nas rotas | a versão vive só na base (seção 2) |
| Requisição sem timeout, ou sem cancelamento | `AbortSignal.timeout` combinado com o sinal de quem pediu (seção 4) |
| Requisição sem `X-Request-Id` | toda requisição envia o identificador da ação (seção 4) |
| Enviar cookies sem decisão | `credentials: 'omit'` (seção 7) |
| Depender de que o servidor devolva `X-Request-Id` | a correlação é do cliente; o retorno é bônus (seção 4) |
| `PATCH` com delta ("avançar uma") | valores absolutos (seção 11) |
| Criar cena com o id gerado só pelo servidor, sem como detectar repetição | id gerado pelo cliente (seção 11) |
| Repetir escrita sozinho | só a pessoa repete (seção 11) |
| Tratar reordenação como atômica | recarregar a coluna após qualquer falha (seção 11) |
| Depender do padrão de 10 itens do servidor | sempre enviar `_limit` (seção 9) |
| Ordenar sem desempate | `position,id` (seção 9) |
| Contrato mudou sem teste de contrato no mesmo PR | atualizar o teste no mesmo PR (seção 12) |
| Teste de adaptador com `fetch` simulado | o servidor real em processo (seção 12) |

---

## Checklist

Antes de abrir um PR que mexe em chamada à API:

- [ ] Todo acesso à rede passa por `infrastructure/http`, e nenhum componente conhece rota ou verbo?
- [ ] O verbo é `PATCH` para editar, mover e reordenar, e nenhuma chamada usa `PUT` nem `POST` em rota de item?
- [ ] A URL é montada com `URL`/`URLSearchParams`, e a versão vem só da base?
- [ ] A listagem pede `step`, `_page`, `_limit` (sempre enviado, dentro do teto) e ordenação por `position,id`?
- [ ] O corpo de cada operação é um tipo de fronteira próprio, só com os campos que mudam?
- [ ] A resposta é lida como `unknown` por um `*FromJson`, sem `as`?
- [ ] O status decide o erro, o corpo de erro não é lido como JSON nem vai à tela ou ao log, e o `problem+json` só é aproveitado se declarado?
- [ ] Toda requisição tem timeout, é cancelável, envia `X-Request-Id` e `credentials: 'omit'`?
- [ ] O `PATCH` leva valores absolutos, e a escrita nunca é repetida automaticamente?
- [ ] A reordenação recarrega a coluna em qualquer falha?
- [ ] O teste de contrato foi atualizado no mesmo PR, contra o servidor real em processo?
- [ ] O PR lista como recomendação o que ficou fora de escopo (autenticação, detecção de conflito, lote)?
- [ ] Este documento descreve o contrato atual, não o de quando nasceu?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Editar, mover e reordenar com `PATCH` de valores absolutos | `PUT`; `POST` em `/scenes/{id}`; delta | `PUT` apaga o que o corpo não traz, `POST` é 404 no servidor, e um delta repetido altera duas vezes |
| Id de cena criada **gerado pelo cliente** (UUID) | id gerado só pelo servidor | `key` estável antes da confirmação e repetição detectável |
| Decidir o erro **pelo status**, sem depender do corpo; `problem+json` só se declarado | ler `response.json()` na resposta de erro | o 400 e o 500 do servidor são HTML, e o 500 vaza caminhos |
| Uma página por coluna, com `step`, `_page`, `_limit` e ordenação `position,id` | `GET /scenes` inteiro | o servidor oferece, e o desempate evita pular/repetir itens |
| Sempre enviar `_limit` | confiar no padrão do servidor (10) | o padrão silencioso muda o que a tela mostra |
| `credentials: 'omit'` | herdar o padrão | a ausência de credencial é explícita |
| `X-Request-Id` em toda requisição; o cliente não depende do retorno | correlação só se o servidor devolver | o `json-server` não devolve |
| Reordenar = vários `PATCH`, recarregando a coluna em qualquer falha | supor atomicidade | o servidor não tem lote nem transação |
| Mudança de dados: `position` e `productionId` entram; `columnId` e `version` aleatório saem | manter os campos do código inicial | `columnId` está incorreto em 95 de 100 cenas; `version` não tem significado |
| Teste de contrato contra o `json-server` real em processo | `fetch` simulado | só o servidor de verdade reprova o verbo errado |
| Gerar tipos a partir de OpenAPI **se** houver servidor real | tipos de fronteira à mão | contrato derivado do servidor, e não uma segunda fonte |

---

**[Estrutura →](../fundamentos/ESTRUTURA.md)**
