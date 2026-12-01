[← Índice](../../PADRONIZACAO_INDEX.md) · [← CONDICIONAIS.md](CONDICIONAIS.md)

# Valores, Tipos e Temporalidade — TypeScript

> **Escopo**: o princípio — tipo é o único contrato que o compilador faz
> cumprir sozinho — e as regras para valores em **TypeScript**. Três pontos
> concentram o documento: os tipos de data e hora (instante e **data civil**),
> a **seção 6 (datas civis e o "hoje")**, que é o assunto central porque é onde
> nasce o bug de data de gravação, e o fato de o JavaScript não ter tipos
> distintos para o que o domínio distingue — tudo é `string` ou `number`. O
> equivalente de "tipo distinto" é o **tipo de marca** (*branded type*). Ver
> [Particularidades de TypeScript](#particularidades-de-typescript).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto conceitual, não os nomes exatos exibidos. O
> comportamento de fuso horário citado na seção 6 foi verificado em execução.
>
> **Documentos relacionados**: [`CONDICIONAIS.md`](CONDICIONAIS.md),
> [`VALIDACAO.md`](../qualidade/VALIDACAO.md) e
> [`API.md`](../qualidade/API.md).

## Sobre Este Documento

Define **unidades canônicas do domínio**, como representá-las em tipos para que
confusão de unidade seja — sempre que possível — **erro de compilação** e não
bug em produção, e a política de relógio e de tempo do projeto (dois propósitos,
dois relógios).

**Quando consultar**: ao introduzir qualquer valor novo no domínio (id, data,
posição, contagem), qualquer data/hora, qualquer coleção exposta ou qualquer
valor que possa estar ausente — e ao revisar assinaturas que recebem `string`
ou `number` "soltos".

---

## Particularidades de TypeScript

| Tema | Regra neste projeto |
|---|---|
| Tipos distintos para o que o domínio distingue | **tipo de marca**: `string` e `number` brutos não cruzam camadas (seção 2) |
| `Date` | mutável, com fuso implícito e com **interpretação diferente conforme o formato do texto**: **proibido em `domain` e `application`** (seção 1 e seção 6) |
| Número | `number` é ponto flutuante binário (IEEE-754). Serve para contagem e posição; **não serve para dinheiro** (ver nota abaixo) |
| Data só com dia | texto `AAAA-MM-DD` num tipo de marca (`CalendarDate`), nunca `Date` |
| Instante | texto ISO-8601 em UTC, terminado em `Z`, num tipo de marca (`Instant`) |
| Duração | `performance.now()` (relógio monotônico) |
| Coleção só-leitura | `readonly T[]` e `ReadonlyMap`: **só existe em tempo de compilação** (seção 7) |
| Ausência | sem `null`/`undefined` no domínio (ver [`CONDICIONAIS.md`](CONDICIONAIS.md)); com `strict` e `noUncheckedIndexedAccess` ligados |
| Valor de fronteira | `unknown`, nunca `any`: o que vem de fora é validado antes de virar tipo do domínio |

> **O Studio Flow não manipula dinheiro.** Se um dia aparecer, `number` não pode
> representá-lo (`0.1 + 0.2 !== 0.3`), e a escolha entre inteiros da menor
> unidade e um decimal exato é uma **decisão nova**, com registro em
> [`DECISOES.md`](../fundamentos/DECISOES.md) e um tipo `Money` próprio. Até lá,
> nenhum `number` do domínio pode ser tratado como quantia.

---

## Princípio

Tipo é o único contrato que o compilador faz cumprir sozinho. Um bug de
unidade ou de papel — passar o id de uma produção onde se espera o de uma cena,
ou tratar `"2025-06-01"` como instante quando é um dia — é do tipo mais
traiçoeiro que existe: **passa por todo teste**, porque os dois valores são a
mesma `string`, e só se revela em produção, quando um fuso horário diferente
muda o dia.

É também um custo de leitura, na mesma linha de [`CONDICIONAIS.md`](CONDICIONAIS.md):
uma assinatura `schedule(id: string, date: string, to: number)` obriga o leitor
a investigar o corpo, o arquivo, quem chamou — até descobrir qual `string` é o
id e qual é a data. A assinatura
`schedule(id: SceneId, date: CalendarDate, to: StepId)` **responde na
assinatura**.

Regras cobradas em revisão:

- Primitivo "solto" só quando **a unidade já está no nome do parâmetro** e o
  valor é local a uma função.
- Valor que **cruza camadas** e carrega invariante vira tipo de valor dedicado —
  a invariante é validada em um ponto de criação, não espalhada por `if` em
  todos os usadores.
- Medida de **duração** usa relógio monotônico; **carimbo** usa UTC. Os dois
  nunca trocam de lugar (ver seção 5).

```ts
// ERRADO — unidade implícita; o compilador não vê diferença entre id, data e texto
export const schedule = (id: string, date: string, to: number): void => { /* ... */ };

// CORRETO — papel e unidade na assinatura; confusão vira erro de compilação
export const schedule = (id: SceneId, date: CalendarDate, to: StepId): Result<Scene, ScheduleError> => { /* ... */ };
```

---

## Árvore de Decisão: Representar um Valor

```text
Preciso representar um valor
│
├─ É data/hora?
│   ├─ É um instante (criação, atualização, evento)? ─────> Instant, em UTC (§1)
│   ├─ É um dia do calendário, sem hora (data de gravação)? > CalendarDate "AAAA-MM-DD" (§1, §6)
│   ├─ Preciso do "hoje" do usuário? ─────────────────────> Clock injetado → CalendarDate (§5, §6)
│   └─ É medir QUANTO TEMPO durou? ───────────────────────> performance.now() (§5)
│
├─ É unidade do domínio (contagem, posição, etapa)?
│   ├─ Cruza camadas / carrega invariante? ───────────────> tipo de valor dedicado (§2)
│   └─ Local a uma função? ───────────────────────────────> primitivo + unidade no nome do parâmetro (§2)
├─ É ID de agregado? ─────────────────────────────────────> tipo de marca (§3)
├─ É texto de domínio (título, local)? ───────────────────> string não vazia, normalizada na borda (§4)
├─ Pode ausentar de verdade? ─────────────────────────────> Result / Null Object (§8) — nunca null, undefined, "", 0, -1
├─ É coleção exposta em tipo público? ────────────────────> readonly + cópia na borda (§7)
├─ É valor vindo de fora (JSON, evento, URL)? ────────────> unknown → validado → tipo do domínio (§9)
└─ É limite/threshold usado em +1 lugar? ─────────────────> constante nomeada + doc da decisão (§10)
```

---

## 1. Datas e Horas

O projeto distingue **dois** conceitos de tempo que o JavaScript funde num só
(`Date`), e cada um tem seu tipo:

| Situação | Tipo | Formato | Exemplo neste projeto |
|---|---|---|---|
| Só o **instante** importa (criação, atualização, evento) | **`Instant`** | texto ISO-8601 em UTC, com `Z`: `2025-06-05T23:23:13.281Z` | `updatedAt` da cena; carimbo de um evento de log |
| Um **dia do calendário**, sem hora nem fuso | **`CalendarDate`** | texto `AAAA-MM-DD`, com zeros à esquerda: `2025-06-15` | `recordDate` (data de gravação) |
| Exibição ao usuário | conversão na apresentação | `dd/mm/aaaa`, `Intl` | nunca persistido assim |

```ts
// CORRETO — instante: um momento único, sem ambiguidade de fuso
// domain/time/instant/Instant.ts
export type Instant = Brand<string, 'Instant'>;

// CORRETO — dia do calendário: gravar "no dia 15" é um dia, não um instante; não tem fuso
// domain/time/CalendarDate.ts
export type CalendarDate = Brand<string, 'CalendarDate'>;

// ERRADO — `Date` para uma data de gravação: o valor muda de dia conforme o fuso (seção 6)
const recordDate: Date = new Date(form.recordDate);

// ERRADO — texto cru: nada impede "15/06/2025", "2025-6-5" ou um instante no lugar
const recordDate: string = form.recordDate;
```

**Persistência:** o instante e a data civil são gravados **como texto**, exatamente
no formato acima. A API (json-server) não tem tipo de data: o contrato é o
formato do texto, e quem o garante é o ponto único de leitura de cada tipo
(seção 6).

**O relógio nunca é o do sistema dentro de regra de domínio**: o instante e o
"hoje" vêm de um `Clock` injetado (seção 5) — é o que permite o teste fixar o
tempo.

**Por quê dois tipos e não um `Date`:** `Date` representa um *instante*, mas é
usado para tudo. Quando se usa um instante para guardar "o dia 15", a
informação "qual dia" passa a depender de em que fuso alguém olha. Um
`CalendarDate` não tem fuso: **o dia 15 é o dia 15 em qualquer lugar**.

---

## 2. Unidades do Domínio

### Tabela Canônica

| Grandeza | Unidade canônica | Tipo | Observação |
|---|---|---|---|
| **Etapa** da cena | inteiro de 1 a 5 | `StepId` (união literal `1 \| 2 \| 3 \| 4 \| 5`) | fechada: o compilador conhece todos os valores |
| **Instante** | UTC | `Instant` | §1 |
| **Data civil** | dia do calendário | `CalendarDate` | §1, §6 |
| **Duração** entre eventos | milissegundos, monotônico | `number` medido por `performance.now()` | §5; o nome leva a unidade (`elapsedMs`) |
| **Posição** na coluna | inteiro ≥ 0 (chave de ordem, com espaçamento) | `Position` | ordem é **inteira**: uma chave fracionária (`1.5`, `1.25`…) esgota a precisão do ponto flutuante após algumas dezenas de divisões ao meio; o espaçamento deixa o inteiro do meio livre |
| **Id** de cena, de produção | texto | `SceneId`, `ProductionId` | §3 |
| **Episódio** | inteiro positivo | `EpisodeNumber` | a API guarda texto (`"10"`); **ordenar o texto coloca `"10"` antes de `"2"`**, então a leitura converte uma vez, na borda |
| Contagem (cenas, página) | inteiro | `number` | sem unidade, mas nome explícito (`pageSize`, `sceneCount`) |
| Texto de domínio (título, local) | — | `string` não vazia | §4 |

### Regra do Nome Carregando a Unidade

Nenhuma função de domínio recebe `number` ou `string` "solto" quando o contexto
permite ambiguidade — **o nome do parâmetro (ou da constante) sempre carrega a
unidade ou o papel**: `delayMs`, `toleranceInPx`, `pageSize`.

```ts
// ERRADO — o chamador pode inverter os argumentos sem erro algum
export const placeAt = (column: number, index: number): void => { /* ... */ };

// CORRETO — papel na assinatura, ordem inequívoca
export const placeAt = (step: StepId, position: Position): Placement => { /* ... */ };
```

### Tipos de Valor Dedicados

Quando um valor **cruza camadas** e carrega invariante, o tipo de valor
dedicado transforma a confusão em erro de compilação. Em TypeScript o veículo é
o **tipo de marca**: um `string` ou `number` que o compilador trata como tipo à
parte.

```ts
// domain/value/Brand.ts — o tipo de marca: existe só em tempo de compilação, sem custo em runtime
declare const brand: unique symbol;
export type Brand<T, B extends string> = T & { readonly [brand]: B };

// domain/value/makeBrand.ts — o ÚNICO ponto do projeto que usa asserção de tipo para criar um valor
// de domínio. Todo tipo de marca nasce por aqui, e só depois de uma validação (seção 3 e seção 6).
// Coberto por teste.
export const makeBrand = <T, B extends string>(value: T): Brand<T, B> => value as Brand<T, B>;

// CORRETO — com invariante: a função de criação valida e só então marca
// domain/scene/id/parseSceneId.ts
export const parseSceneId = (text: string): Result<SceneId, InvalidSceneId> => { /* valida e marca */ };

// o compilador agora diferencia: isto NÃO compila
//   const production: ProductionId = someSceneId;
//   const scene: SceneId = '1';
```

> **A marca não valida nada sozinha.** `makeBrand` é só a "assinatura" do tipo.
> A invariante (formato, faixa) é verificada **antes**, na função de criação do
> tipo (`parseCalendarDate`, `parseSceneId`), e o resultado dessa função é um
> `Result`. Quem chama `makeBrand` direto, fora dessas funções, burla o contrato:
> o teste de arquitetura recusa o import de `makeBrand` fora de
> `domain/**/parse*` e `domain/**/*Id.ts`.

**Quando primitivo basta vs. tipo de valor**: primitivo com o papel no nome do
parâmetro quando o valor é **local a uma função**; tipo de valor dedicado quando
o valor **cruza camadas**, é retornado por porta, persistido, exibido ou
comparado em testes.

---

## 3. IDs como Tipos de Valor

IDs de agregados nunca são `string` crus nas assinaturas de domínio e de
aplicação. Um tipo por agregado torna "passar `ProductionId` onde se espera
`SceneId`" um **erro de compilação**:

```ts
// CORRETO
export type SceneId = Brand<string, 'SceneId'>;
export type ProductionId = Brand<string, 'ProductionId'>;

// ERRADO — o compilador aceita trocar um pelo outro silenciosamente
export const findScene = (id: string): Promise<Scene> => { /* ... */ };
export const moveScene = (from: string, to: string): void => { /* ... */ };
```

**A fronteira é barata**, sem biblioteca de conversão:

- **API:** o adaptador recebe o JSON como `unknown`, valida e converte para o
  tipo do domínio **num único ponto** (o `*FromJson` do adaptador). A API guarda o
  id como texto, e é assim que ele entra no domínio.
- **Interface:** o id sai do domínio já tipado e chega ao componente como `SceneId`.
  Em React, o `key` de uma lista de cenas é **sempre** o `SceneId` — nunca o
  índice do `map`, porque a posição muda quando a cena é reordenada ou movida.
- **Estado do arrastar:** o id que o `dnd-kit` devolve é `string | number`, e é
  convertido para `SceneId` na borda do evento, uma única vez.

**Por quê:** `moveScene(production.id, scene.id)` com dois `string` crus é
exatamente a chamada que compila, passa em teste feliz e age sobre a entidade
errada.

---

## 4. Texto Não Vazio e Normalizado na Borda

Todas as strings de domínio são não nulas e **normalizadas uma única vez, na
borda**. O domínio não recebe nem devolve `null`, `undefined` ou `""` como
"sem valor".

```ts
// CORRETO — o título é normalizado e validado na criação; nunca vazio daqui para frente
// domain/scene/title/parseSceneTitle.ts
export const parseSceneTitle = (text: string): Result<SceneTitle, InvalidSceneTitle> => { /* trim + não vazio + limite */ };

// ERRADO — a limpeza do texto é repetida a cada uso (o componente `Scene` hoje chama
// `.trim()` a cada renderização, dentro de um `useMemo` sem custo real)
const computedTitle = useMemo(() => title.trim(), [title]);
```

**Dado genuinamente opcional** (o local de gravação, por exemplo): ausência
**modelada**, não `""` — ver [`CONDICIONAIS.md`](CONDICIONAIS.md), nível 8 (Null
Object). Qual campo é obrigatório e qual é opcional é decisão de domínio, e o
formulário reflete isso nos atributos (`required`).

---

## 5. Relógio — Dois Propósitos, Dois Relógios

| Propósito | Relógio | Mecanismo | Exemplo |
|---|---|---|---|
| **Carimbo**: quando aconteceu (exibir, ordenar, persistir) | de parede, em UTC | **`Clock` injetado** → `clock.now()` (`Instant`) | `updatedAt`; carimbo de um evento de log |
| **"Hoje" do usuário**: que dia do calendário é agora | de parede, no fuso **local** | **`Clock` injetado** → `clock.today()` (`CalendarDate`) | regra "a data de gravação não pode estar no passado" |
| **Duração**: quanto tempo durou (latência, medição) | **monotônico** | `performance.now()` | tempo de uma requisição no log |

O `Clock` é uma **porta** do domínio, com uma operação por arquivo, e o único
código do projeto que toca em `Date` é o seu adaptador:

```ts
// domain/time/ports/InstantSource.ts
export interface InstantSource { now(): Instant }

// domain/time/ports/TodaySource.ts
export interface TodaySource { today(): CalendarDate }

// domain/time/ports/Clock.ts — só compõe as duas operações
export interface Clock extends InstantSource, TodaySource {}

// infrastructure/time/systemClock.ts — o ÚNICO uso de `Date` do projeto
// (a documentação do adaptador diz como o "hoje" é calculado; ver seção 6)
export const systemClock: Clock = { /* ... */ };
```

Medições de duração usam `performance.now()` (relógio monotônico), **nunca**
`Date.now()` nem `new Date()` — o relógio de parede pode andar para trás por
ajuste do sistema, e a duração calculada fica negativa ou inflada sem nenhum
erro.

```ts
// ERRADO — sensível a ajuste de relógio do sistema
const start = Date.now();
// ... operação ...
const durationMs = Date.now() - start; // pode ser negativo

// CORRETO — monotônico, seguro para medir intervalos
const start = performance.now();
// ... operação ...
const durationMs = performance.now() - start;
```

**Carimbo nunca vem de `new Date()` solto no domínio.** O `Clock` é injetado
no caso de uso; em produção a raiz de composição fornece `systemClock`, no
teste um relógio fixo ([`TESTES.md`](../qualidade/TESTES.md)). A proibição é a
**troca de papéis**: duração nunca com relógio de parede, carimbo e "hoje"
sempre com `Clock`.

---

## 6. Datas Civis e o "Hoje"

Esta é a seção central do documento. "Use um tipo de data" é o princípio, **mas
não é suficiente**: a data de gravação de uma cena é um *dia*, e cada decisão
sobre como lê-la, compará-la e obtê-lo "hoje" pode reintroduzir o erro que o
tipo existe para evitar.

### 6.1 O Problema: `Date` Muda o Dia Conforme o Fuso

O `<input type="date">` entrega o texto `2025-01-01`. Se esse texto vai para
`new Date(...)`, o JavaScript o interpreta como **meia-noite em UTC**, e então
qualquer leitura "local" do resultado depende do fuso de quem olha. Verificado
em execução:

| Fuso do usuário | `new Date("2025-01-01").getDate()` |
|---|---|
| `UTC` | `1` |
| `America/Sao_Paulo` (UTC-3) | **`31`** (o dia anterior) |

O mesmo vale para obter o "hoje": `new Date().toISOString().slice(0, 10)` devolve
a data **em UTC**. Às 23:30 em São Paulo no dia 15 de junho, ela devolve
`2025-06-16`: o "hoje" já virou amanhã. Uma regra de "não pode ser no passado"
construída assim **aceita ontem e recusa hoje** em parte do dia, e só para
quem está atrás do UTC — o tipo de falha que nenhum teste rodado em UTC apanha.

> **Esta é a causa provável do comportamento incorreto da data de gravação no
> modal** (`new Date(value)` e comparação com `Date`). A correção não é um `if`
> melhor: é tirar `Date` do caminho da data civil.

### 6.2 O Tipo: `CalendarDate`, Texto com Formato Fixo

`CalendarDate` é o texto `AAAA-MM-DD` com **zeros à esquerda**, num tipo de
marca. Não é `Date`, não tem hora, não tem fuso.

**A leitura é o único ponto de criação** e exige as duas coisas:

1. o **formato**: `AAAA-MM-DD`, com zeros (`2025-6-5` é recusado);
2. um **dia que existe no calendário**: `2025-02-30` é recusado, e
   `2024-02-29` é aceito (ano bissexto).

```ts
// domain/time/calendarDate/parseCalendarDate.ts — o único ponto de criação de CalendarDate
export const parseCalendarDate = (text: string): Result<CalendarDate, InvalidCalendarDate> =>
  mapResult(
    runPipeline(
      [
        requireThat(hasCalendarFormat, invalidCalendarDateFor),
        requireThat(isExistingCalendarDay, invalidCalendarDateFor),
      ],
      text,
    ),
    (valid) => makeBrand<string, 'CalendarDate'>(valid),
  );

// domain/time/calendarDate/rule/isLeapYear.ts — a regra tem nome, e sem `&&`/`||` de 3+ operandos
export const isLeapYear: Rule<number> = anyOf([
  allOf([divisibleBy(4), notDivisibleBy(100)]),
  divisibleBy(400),
]);
```

### 6.3 Comparar: Como Texto, Porque o Formato é Fixo

Com zeros à esquerda e partes na ordem ano-mês-dia, a **ordem alfabética é a
ordem cronológica**: `"2025-06-15" >= "2025-06-09"`. É por isso que a data é
comparada **como texto**, sem converter para `Date`.

Isso só é verdade se **todo** `CalendarDate` obedece ao formato — e é por isso
que a leitura (6.2) é o único ponto de criação. Sem ela, `"2025-10-01" >=
"2025-9-01"` dá `false`, em silêncio.

```ts
// domain/time/calendarDate/compareCalendarDates.ts
export const compareCalendarDates = (a: CalendarDate, b: CalendarDate): number => a.localeCompare(b);

// domain/scene/rule/isNotInThePast.ts — "igual ou posterior a hoje" (a regra da data de gravação)
export const isNotInThePast: Rule<DateCheck> = ({ date, today }) => date >= today;
```

### 6.4 O "Hoje": Calculado Uma Vez, no Fuso Local, no Adaptador

O "hoje" do usuário é o dia do calendário **no fuso dele**. O adaptador do
`Clock` o calcula **pelas partes locais** de `Date` (`getFullYear`,
`getMonth`, `getDate`) e **nunca** por `toISOString()`:

```ts
// infrastructure/time/todayFromLocalParts.ts
// Monta o "hoje" a partir das partes LOCAIS. `toISOString()` devolveria o dia em UTC,
// que já é "amanhã" a partir das 21:00 em São Paulo (UTC-3).
export const todayFromLocalParts = (now: Date): CalendarDate => { /* ... */ };
```

A conversão para `Date` acontece **só aqui**, e o resultado volta ao domínio como
`CalendarDate`. O restante do código — regra, caso de uso, componente — recebe o
"hoje" já pronto, por parâmetro.

### 6.5 Exibir: Sem Passar Por `Date`

Mostrar uma data civil ao usuário **não** reintroduz `Date`: a apresentação
reordena as partes do texto.

```ts
// presentation/format/formatCalendarDate.ts — "2025-06-15" -> "15/06/2025", sem `Date`
export const formatCalendarDate = (date: CalendarDate): string =>
  date.replace(/^(\d{4})-(\d{2})-(\d{2})$/, '$3/$2/$1');

// ERRADO — passar por `Date` devolve o dia anterior para quem está atrás do UTC
export const formatCalendarDateWrong = (date: string): string => new Date(date).toLocaleDateString('pt-BR');
```

O instante, ao contrário, **é** exibido com `Intl.DateTimeFormat`, no fuso do
usuário, porque um instante é o mesmo momento em qualquer lugar e só a
apresentação o traduz.

### 6.6 O Atributo `min` e a Regra

O `<input type="date" min="…">` reforça a regra no navegador, mas **não a
substitui**: o atributo é só dica de interface, e a regra do domínio
(`isNotInThePast`) é a que vale. O valor de `min` é o próprio `today()` do
`Clock`, e nunca um cálculo local do componente.

### 6.7 Cenas Que Já Estão No Passado

Os dados de partida têm datas de gravação **anteriores a hoje**. A regra "não
pode ser no passado" vale para **escolher uma data nova**; o que acontece ao
salvar uma cena antiga *sem alterar a data* é uma decisão de produto, descrita em
[`VALIDACAO.md`](../qualidade/VALIDACAO.md). O tipo `CalendarDate` não muda com
isso: a data antiga continua sendo uma data válida.

### 6.8 Testes Que Fixam Esta Seção

| Teste | Garante |
|---|---|
| `parseCalendarDate` — formato | recusa `2025-6-5`, `15/06/2025`, `2025-06-15T10:00:00Z` e texto vazio |
| `parseCalendarDate` — calendário | recusa `2025-02-30` e `2023-02-29`; aceita `2024-02-29` |
| `isLeapYear` | `1900` não, `2000` sim, `2024` sim, `2025` não |
| `isNotInThePast` | a data **igual** a hoje é aceita; ontem é recusado |
| `compareCalendarDates` | ordena `2025-10-01` depois de `2025-09-01` |
| `todayFromLocalParts` em **vários fusos** | às 23:30 de 15/06 em `America/Sao_Paulo` o "hoje" é `2025-06-15`, e não `2025-06-16`; o mesmo instante dá `2025-06-16` em `Pacific/Kiritimati` |
| `formatCalendarDate` | `2025-01-01` vira `01/01/2025` sob **qualquer** fuso |

> **Os testes de fuso mudam `process.env.TZ` em execução.** Foi verificado que o
> Node respeita a mudança em tempo de execução, então o mesmo arquivo de teste
> cobre os dois fusos sem depender da máquina de quem roda. Todo teste de data
> **deve** rodar ao menos em `UTC` e em um fuso atrás do UTC.

---

## 7. Coleções Imutáveis em Superfície Pública

Toda coleção exposta por tipo público é **imutável**: propriedades `readonly`,
arrays `readonly T[]`, mapas `ReadonlyMap`.

```ts
// CORRETO — o tipo público não oferece como mutar, e a coleção guardada é uma cópia
// domain/column/Column.ts
export interface Column {
  readonly step: StepId;
  readonly scenes: readonly Scene[];
}

// ERRADO — qualquer chamador muta o estado interno fora das funções de domínio
export interface ColumnWrong {
  step: StepId;
  scenes: Scene[];
}
```

**Armadilha**: `readonly` **só existe em tempo de compilação**. Em execução, o
array continua sendo um array comum, e quem guardou a referência original
enxerga as mudanças. `readonly T[]` é uma *vista*, não uma fotografia. Por isso:

- **Na borda**, o dado vindo de fora é **copiado** ao virar tipo do domínio
  (`[...items]`), e o original não é guardado.
- **Nenhuma função muta o que recebe.** `sort`, `reverse`, `splice` e `push`
  sobre um parâmetro são proibidos: copie antes (`[...scenes].sort(...)`).
- **Acumulador local** que não sai da função pode ser mutado (é o que
  `groupScenesByStep` faz antes de devolver): a regra protege o que é
  *recebido* e *devolvido*, não o que é interno.
- **No React**, o estado nunca é mutado: o reducer devolve um valor novo. Uma
  mutação no lugar não dispara nova renderização, e é a origem de telas
  desatualizadas.

**Por quê:** a invariante do agregado ("cenas só mudam de etapa pelas funções do
domínio") é burlada por um `.push()` de fora — e o leitor do chamador não tem
como saber que aquele array é proibido de mutar.

---

## 8. Ausência Como Tipo, Nunca Como Valor Mágico

Em TypeScript o `strict` já distingue `T` de `T | undefined`, mas isso não basta
para o domínio: a ausência em um tipo de união obriga **todo** usador a tratá-la
com um `if` — a bifurcação que [`CONDICIONAIS.md`](CONDICIONAIS.md) existe para
eliminar. Por isso o domínio **não usa `null` nem `undefined`**. Ausência é:

- **`Result<T, E>`** quando é erro (cena não encontrada) —
  [`ERROS.md`](../qualidade/ERROS.md);
- **Null Object** quando tem comportamento padrão
  ([`CONDICIONAIS.md`](CONDICIONAIS.md), nível 8);
- **`undefined` só como retorno de uma consulta de fronteira** (`Map.get`,
  `array.find`, acesso indexado), convertido para `Result` **na primeira
  chamada** por `fromAbsence`.

Nunca valor mágico: `-1`, `""`, `0`, `NaN`, `"none"`. **O código atual é um
catálogo do anti-padrão:** o contexto de produções guarda
`selectedProduction: Production | null`, e `deselectProduction` despacha
`initialState.productions[0]` — que é `undefined`. A tela funciona por acidente,
porque `undefined` é "falso"; o tipo diz uma coisa, o valor é outra.

```ts
// ERRADO — "nenhuma produção" é null num lugar e undefined no outro
selectedProduction: Production | null;
deselectProduction: () => dispatch({ type: 'SELECT_PRODUCTION', payload: initialState.productions[0] });

// CORRETO — a ausência da seleção é um estado do domínio, não um valor inventado
// domain/production/Selection.ts
export type Selection =
  | { readonly kind: 'none' }
  | { readonly kind: 'selected'; readonly production: Production };
```

---

## 9. Tipos Explícitos em Assinaturas Públicas

Todo export declara o **tipo de retorno** e os tipos de **parâmetros**
explicitamente — o TypeScript infere, e é por isso que a regra precisa ser
escrita: uma inferência silenciosa pode mudar o contrato público sem que ninguém
perceba no diff. Local ao corpo de uma função, a inferência é permitida.

- **`const`** por padrão; `let` apenas onde a reatribuição é necessária e
  justificada (e raro, dado o estilo do projeto).
- **`any` é proibido**. O que vem de fora (JSON, evento, parâmetro de URL) entra
  como **`unknown`**, é validado e só então vira um tipo do domínio — nunca se
  "confia" no formato de uma resposta ([`VALIDACAO.md`](../qualidade/VALIDACAO.md)).
- **Anotação de retorno** é obrigatória em export, e a inferência é proibida
  onde esconderia o tipo de um valor de domínio (`const x = scene.recordDate`
  não diz se é `CalendarDate` ou `string`).

---

## 10. Constantes de Domínio Nomeadas

Valores "mágicos" usados em **mais de um lugar** (limites, atrasos, tolerâncias)
são constantes nomeadas, **uma por arquivo**, com **a unidade no nome** — e,
quando o número carrega uma decisão, essa decisão é documentada na própria
constante ([`DOCUMENTACAO.md`](DOCUMENTACAO.md)).

```ts
// CORRETO — nome + unidade + a decisão por trás do número
// domain/step/FINAL_STEP.ts
/**
 * A última etapa do fluxo: uma cena nela não avança mais.
 *
 * @remarks
 * É derivada da tabela de etapas (a etapa sem sucessora), e não um `5` solto, para
 * que acrescentar uma etapa não deixe esta constante desatualizada.
 */
export const FINAL_STEP: StepId = 5;

// presentation/board/DRAG_ACTIVATION_DELAY_MS.ts
export const DRAG_ACTIVATION_DELAY_MS = 200;

// ERRADO — o que significa 200? quem lê não sabe, e cada uso pode divergir
useSensor(PointerSensor, { activationConstraint: { delay: 200, tolerance: 5 } });
```

---

## Proibições Absolutas

- **`Date` em `domain` e `application`**, e `new Date(texto)` para ler uma data
  civil → `CalendarDate` e `Instant` (§1, §6). O único uso de `Date` é o
  adaptador do relógio.
- **`toISOString().slice(0, 10)` para obter o "hoje"** → as partes locais, no
  adaptador do `Clock` (§6.4).
- **Comparar datas civis sem a leitura estrita** (texto sem zeros, ou fora do
  formato) → `parseCalendarDate` é o único ponto de criação (§6.2, §6.3).
- **Formatar uma data civil passando por `Date`** → reordenar as partes do texto
  (§6.5).
- **`Date.now()`/`new Date()` para medir duração** → `performance.now()` (§5).
- **`Date.now()`/`new Date()` solto em regra de domínio** → `Clock` injetado (§5).
- **`string`/`number` crus como id, data ou posição em assinatura de domínio** →
  tipo de marca (§2, §3).
- **`makeBrand` fora da função de criação do próprio tipo** → o teste de
  arquitetura o recusa (§2).
- **`number` para dinheiro** → decisão nova com registro (nota em
  [Particularidades](#particularidades-de-typescript)).
- **Chave de ordenação fracionária por divisão ao meio** → posição inteira (§2).
- **`null`/`undefined` como ausência; `0`, `-1`, `""`, `NaN` como "não
  informado"** → `Result`/Null Object (§8).
- **`any`** → `unknown` na fronteira, tipo do domínio depois da validação (§9).
- **Array público mutável; mutar parâmetro recebido** → `readonly` e cópia (§7).
- **Índice do `map` como `key` de lista** → o id do domínio (§3).
- **Literal repetido em mais de um lugar** → constante nomeada, com decisão
  documentada (§10).

---

## Checklist de Autor

- [ ] O valor segue a tabela canônica de unidades (§2)?
- [ ] Id, data, instante e posição são tipos de marca, e não `string`/`number` crus?
- [ ] Todo tipo de marca nasce de uma função de criação que valida e devolve `Result`?
- [ ] Nenhum `Date` em `domain` ou `application`, e o único uso é o adaptador do `Clock`?
- [ ] A data de gravação é `CalendarDate` e é comparada como texto, depois da leitura estrita?
- [ ] O "hoje" vem do `Clock` injetado, calculado pelas partes locais, e não por `toISOString()`?
- [ ] A exibição de data civil não passa por `Date`?
- [ ] Os testes de data rodam em `UTC` e em um fuso atrás do UTC?
- [ ] Duração medida com `performance.now()`?
- [ ] Coleção pública `readonly`, copiada na borda, e nenhuma função muta o que recebe?
- [ ] Ausência é `Result`/Null Object, nunca `null`, `undefined` nem valor mágico?
- [ ] O que vem de fora entra como `unknown` e é validado antes de virar tipo do domínio?
- [ ] Exports têm tipo de retorno explícito?
- [ ] Literais repetidos viraram constantes nomeadas, com a unidade no nome e a decisão documentada?

## Checklist de Review

- [ ] Há `new Date(...)` lendo texto, ou `toISOString().slice(0, 10)` obtendo o "hoje"?
- [ ] Há `Date.now()` ou `new Date()` fora do adaptador do relógio?
- [ ] Há `string` ou `number` cru onde um id, uma data ou uma posição era esperado?
- [ ] Há `makeBrand` fora de uma função de criação?
- [ ] Algum `0`, `-1`, `""` ou `undefined` faz papel de "não encontrado" ou "não informado"?
- [ ] Há `any`, ou uma resposta de API usada sem validação?
- [ ] Há mutação de parâmetro (`sort`, `push`, `splice`) ou de estado do React?
- [ ] A assinatura responde sozinha, sem abrir o corpo, às perguntas de unidade e de fuso?

---

**[Estruturas Condicionais ←](CONDICIONAIS.md)**
