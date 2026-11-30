[← Índice](../../PADRONIZACAO_INDEX.md) · [← ERROS.md](ERROS.md) · [Próximo: SEGURANCA.md](SEGURANCA.md)

# Validação — TypeScript / React

> **Escopo**: a validação de entrada em **TypeScript e React**. O princípio é
> que **toda entrada externa é validada na fronteira, uma vez, antes de chegar
> ao domínio** — e, neste projeto, "externa" significa duas coisas: o que a
> **pessoa digita** e o que a **API devolve**. O mecanismo é **declarativo**: uma
> tabela de regras por campo (para o que se digita) e uma função de leitura por
> tipo (para o que chega), com os atributos nativos do HTML como reforço (nível
> 10 de [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)). Ver
> [Mecanismo de Validação](#mecanismo-de-validação).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto conceitual. O **código inicial do desafio** **não
> validava nada**: o modal gravava o que estivesse nos campos, o objeto que a API
> devolvia circulava pela tela sem conferência, e a data de gravação era lida com
> `new Date(...)`. Foi **verificado** que o servidor de desenvolvimento
> (`json-server`) **também não valida nada**: aceita `title: 12345`,
> `step: "banana"`, `recordDate: null` e campos inventados, e cria uma cena a
> partir de um corpo vazio (resposta 201). **O cliente é a única barreira antes
> da gravação.**

Define onde toda entrada externa é validada: inventário dos pontos de entrada,
separação entre validação de borda, validação que só o domínio consegue fazer e
validação de estado, ponto único, as regras de entrada de cada campo, o formato
único do erro de validação, mensagens acionáveis, texto livre e a cobertura de
teste.

---

## Mecanismo de Validação

| Tema | Regra neste projeto |
|---|---|
| Onde mora a regra de campo | **uma tabela por formulário** (`sceneFieldRules`): dado, não código; cada regra é uma função pura com nome e mensagem |
| Onde mora a regra de formato real | **na função de leitura do tipo** (`parseCalendarDate`, `parseSceneTitle`…) — uma fonte só |
| Quem aciona | o **hook do formulário**, ao enviar e ao sair do campo; a **função de leitura**, ao receber da API |
| Resultado de validação | **`Result<T, ValidationError>`** — nunca exceção. O erro leva `fieldErrors` |
| Atributos nativos do HTML | **reforço de interface** (`required`, `maxLength`, `min`), nunca a regra. O formulário usa `noValidate`: as mensagens são as do projeto |
| Idioma das mensagens | português, **escritas onde o erro nasce**; o balão nativo do navegador depende do idioma do navegador e **não é usado** (seção 7) |
| Valor rejeitado | **nunca** na mensagem nem no log (seção 6) |
| Resposta da API | entra como `unknown` e **só vira tipo do domínio** depois de lida (seção 9) |
| "Todo campo e toda resposta passam por validação" | por construção **mais testes de arquitetura** (seção 4) |

---

## 1. Validação Centralizada de Toda Entrada Externa

Toda entrada que vem de fora do domínio passa por **validação declarada na
fronteira**, antes de entrar na lógica. Nunca validação espalhada inline nas
funções de negócio.

```ts
// CORRETO — a regra mora na tabela; o caso de uso recebe um comando já válido
// domain/scene/validation/sceneFieldRules.ts
export const sceneFieldRules: Record<EditableSceneField, readonly FieldRule[]> = {
  title: [required, maxLength(SCENE_TITLE_MAX_LENGTH), hasNoControlCharacters],
  description: [maxLength(SCENE_DESCRIPTION_MAX_LENGTH), hasNoControlCharactersExceptNewline],
  episode: [required, isPositiveInteger],
  recordLocation: [maxLength(RECORD_LOCATION_MAX_LENGTH), hasNoControlCharacters],
};

// ERRADO — validação espalhada no componente (foi o código inicial: nenhuma validação;
// a data era lida com `new Date(value)` e os dois ramos do `if` faziam a mesma coisa)
const handleChange = (field: string, value: string) => {
  if (field === 'recordDate') {
    const date = new Date(value);
    if (date.toString() === 'Invalid Date') { setEditedScene({ ...editedScene, [field]: value }); return; }
  }
  setEditedScene({ ...editedScene, [field]: value });
};
```

**Por quê:** centralizar é o que torna possível auditar, com uma leitura só, se
todo ponto de entrada está coberto. Validação espalhada é uma regra que precisa
ser lembrada em cada componente — e o componente em que ninguém lembra é por
onde dado malformado chega ao núcleo.

**O domínio assume, não confia.** `domain` e `application` **assumem** o que a
borda garantiu — não revalidam formato. As invariantes que o **tipo** carrega
(`CalendarDate` no formato `AAAA-MM-DD`, `SceneId` não vazio) são garantidas pela
função de criação do tipo
([`VALORES.md`](../codigo/VALORES.md#2-unidades-do-domínio)), e quebrá-las é *bug
de programação*, não dado malformado.

---

## 2. Pontos de Entrada Externa

Inventário dos pontos em que dado de fora entra no sistema. **Ponto novo entra
nesta tabela no mesmo PR que o cria.**

| Origem | Onde valida | O quê |
|---|---|---|
| **Campos do formulário** (modal de detalhes, criação de cena) | `validateFields` + `sceneFieldRules`, no hook do formulário | obrigatoriedade, tamanho, formato, caractere de controle |
| **Resposta da API** (cenas, produções) | `sceneFromJson`, `productionFromJson`, em `infrastructure` | tipo de cada campo, valor dentro do conjunto (`step` de 1 a 5), formato de data; campo desconhecido é **ignorado**, campo obrigatório ausente é `MalformedResponse` |
| **Eventos de arrastar** (`dnd-kit`) | `toDropTarget`, na borda do evento | o identificador (`string \| number`) vira `SceneId`; o alvo da soltura é reconhecido ou recusado. O `data.current` do `dnd-kit` é **`any`** e nunca é lido direto |
| **Rota e parâmetros de URL** (`react-router`) | a função de leitura da rota, em `presentation/app` | o identificador tem a forma esperada |
| **Armazenamento do navegador** (`localStorage`, se usado) | a função de leitura do dado guardado | o usuário e outras abas **podem editar** esse valor: ele entra como `unknown` |
| **Ambiente** (`import.meta.env`) | `readEnvironment`, na inicialização | URL da API presente e bem formada. Valor ausente ou inválido **impede a inicialização** com uma tela de configuração incorreta — falhar cedo é a validação |
| ~~Arquivos enviados, colar/arrastar conteúdo externo~~ | — | **não existem** neste projeto |

> **A API não é "o banco": é uma fronteira de entrada.** Diferente de um serviço
> que lê o que ele mesmo gravou, o cliente lê o que **outro sistema** devolve —
> que pode estar desatualizado, ter dados antigos ou, como o do desafio, **ter
> sido semeado com valores inconsistentes**. Os dados de partida têm um
> `columnId` que diverge do `step` em 95 de 100 cenas, `episode` como texto e
> todas as datas de gravação no passado. Nenhum desses fatos pode atravessar a
> borda sem leitura.

---

## 3. Borda, Domínio e Estado — Três Perguntas

Duas categorias são clássicas (borda e estado). **Há uma terceira**, que o
sistema de tipos traz à tona:

| Tipo | Pergunta | Onde acontece | Falha vira |
|---|---|---|---|
| **Borda** | o dado tem o **formato** grosso certo? | atributos do HTML e o primeiro passo da tabela de regras: obrigatório, tamanho, caractere de controle; no JSON, o **tipo** de cada campo | `ValidationError` com `fieldErrors` (formulário) ou `MalformedResponse` (resposta) |
| **Domínio (forma)** | o dado é um valor **válido do tipo**? | a função de leitura do tipo (`parseCalendarDate`, `parseEpisodeNumber`, `parseSceneTitle`) | `ValidationError`, **com o mesmo formato** |
| **Estado** | o dado, bem formado, é compatível com o **estado do sistema**? | caso de uso, **com** acesso às portas e ao relógio | erro tipado de domínio: `not-found`, `conflict`, `rule-violation` |

- **Borda** pergunta: formato, tipo, tamanho, obrigatoriedade. **Não consulta o
  servidor nem o relógio.**
- **Domínio (forma)** é o caso intermediário: `2025-02-30` passa por um campo de
  texto e até pela expressão `\d{4}-\d{2}-\d{2}`, e só o domínio sabe que **esse
  dia não existe**. É **entrada malformada** — logo, erro de campo, não "erro de
  servidor" — mas só o domínio consegue dizer.
- **Estado** pergunta: a cena ainda existe? A etapa de origem é a que a tela
  achava? Só se responde consultando o sistema
  ([seção 8](#8-validação-de-estado-no-caso-de-uso)).

**A regra de ouro: borda e domínio produzem o mesmo erro de campo.** A pessoa não
pode distinguir *quem* recusou. Para isso o `ValidationError` **carrega o campo**
a que se refere (`fieldErrors`), seja a recusa do formulário, da função de
leitura ou — quando houver — de uma resposta 400 do servidor:

```ts
// domain/errors/validation/RecordDateInPast.ts
export interface RecordDateInPast extends ValidationErrorShape {
  readonly kind: 'record-date-in-past';
  readonly code: 'SFL-VAL-DAT-002';
}

// domain/errors/validation/recordDateInPastError.ts — a mensagem não repete o valor digitado
export const recordDateInPastError = (): RecordDateInPast => ({
  category: 'validation',
  kind: 'record-date-in-past',
  code: 'SFL-VAL-DAT-002',
  message: 'Corrija os campos destacados.',
  fieldErrors: { recordDate: ['a data de gravação não pode estar no passado'] },
});
```

A tela monta o que mostra a partir de `fieldErrors` — **polimorfismo de dado, sem
`instanceof`** (nível 2 de [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)). O erro
de estado devolve `fieldErrors` vazio e não aparece junto a campo algum.

### A regra de formato tem um dono só

`CalendarDate` tem regra de formato (`AAAA-MM-DD`, com dia que existe). Validá-la
**no atributo HTML e na função de leitura** são duas fontes que divergem. A
divisão:

- **O HTML e a tabela validam o formato grosso** — o que protege contra lixo
  óbvio: `required`, `maxLength`, `type="date"`. Recusa o óbvio e limita o
  tamanho.
- **A função de leitura do tipo é a regra única** do formato real: `parseCalendarDate`
  normaliza e valida o calendário
  ([`VALORES.md`](../codigo/VALORES.md#6-datas-civis-e-o-hoje)). Mudar a regra é
  mudar **um** lugar.

**Por quê:** "forma pura que é invariante do tipo mora no tipo, não em
validador" — o tipo só nasce válido, e não existe "função de validação de data"
chamada à mão em cada uso.

---

## 4. Ponto Único na Interface

Todo dado que entra passa pela validação **antes** de chegar a um caso de uso.
Aqui há **quatro** pontos únicos, um por origem, e cada um é o único lugar onde
a conversão acontece:

| Origem | Ponto único |
|---|---|
| Formulário | `validateFields`, chamado pelo hook do formulário |
| Resposta da API | as funções `*FromJson`, chamadas pelo adaptador |
| Evento de arrastar | `toDropTarget` |
| Ambiente | `readEnvironment` |

```ts
// domain/validation/validateFields.ts — o único validador de formulário: percorre a tabela e coleta TUDO
export const validateFields = <F extends string>(
  fields: readonly F[],
  rules: Readonly<Record<F, readonly FieldRule[]>>,
  values: Readonly<Record<F, string>>,
): Result<Readonly<Record<F, string>>, ValidationError> => {
  const fieldErrors = Object.fromEntries(
    fields
      .map((field) => [field, messagesOf(rules[field], values[field])] as const)
      .filter(([, messages]) => messages.length > 0),
  );
  if (Object.keys(fieldErrors).length === 0) return success(values); // nível 11: o único guard
  return failure(validationFailed(fieldErrors));
};
```

- **Nenhum componente reimplementa a checagem** nem decide a mensagem. Quem
  decide é a tabela, e quem a aplica é o hook.
- **Nenhum adaptador devolve `as Tipo`** sobre o que a API respondeu: ele lê com
  `*FromJson`.
- **O `data.current` do `dnd-kit`**, que é `any`, não é lido em nenhum lugar fora
  de `toDropTarget`.

```tsx
// ERRADO — validação improvisada no componente: mensagem e momento fora do contrato central
const onSubmit = () => {
  if (!title) { setError('título!'); return; }
  save(editedScene);
};

// ERRADO — a resposta da API afirmada como tipo do domínio; o formato do servidor vaza para a tela
const scenes = (await response.json()) as Scene[];
```

### "Toda entrada é validada" é verificável

Numa fronteira com validação embutida isso seria verdade por construção; aqui,
um campo de texto sem `maxLength` ou uma resposta lida com `as` **compila e
funciona** — e simplesmente não valida, em silêncio. Por isso são **testes de
arquitetura**, no mesmo estilo dos de [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md),
lendo `src/` com a API do compilador:

- **`inputsAreValidated`** percorre os arquivos de `presentation/` e falha se
  - algum `<input>` ou `<textarea>` **de texto** não tiver `maxLength`
    (`type="date"` e controles sem texto livre não entram);
  - algum campo de formulário não for ligado a uma entrada da tabela de regras;
- **`noAssertedJson`** percorre `src/` e falha se
  - o resultado de `.json()` ou de `JSON.parse(...)` for afirmado com `as`.

Foi construído um protótipo dessas duas verificações contra arquivos com
violações plantadas: ele acusou o `<input type="text">` e o `<textarea>` sem
`maxLength` e as duas afirmações com `as` sobre `.json()` e `JSON.parse`, sem
acusar o `type="date"` nem o campo com `maxLength`. A ligação campo ↔ tabela é um
esboço, e **deve ser validada ao implementar**.

**Por quê:** um único ponto por origem é o que faz "toda entrada valida" ser
verdade **por construção, não por revisão** — e mantém o formato do erro e as
mensagens num lugar só.

---

## 5. Regras de Entrada dos Campos

*(Substitui "validadores dedicados": a regra mora na tabela, e esta seção é a
**especificação** do que cada formulário exige — fixada no PR do formulário.)*

**Regras gerais:**

- **Uma regra por função, com a restrição mais específica que o campo admite.**
  `required` (e não só "não é `undefined`") em texto obrigatório; `maxLength` em
  **todo** texto livre.
- **O limite do campo é uma constante nomeada**, uma por arquivo, documentada
  ([`VALORES.md`](../codigo/VALORES.md#10-constantes-de-domínio-nomeadas)), e é a
  mesma que alimenta o `maxLength` do HTML e a regra da tabela — o limite existe em
  duas camadas, e a **do domínio é a que vale**.
- **Um conjunto de campos por operação** ([`API.md`](API.md)): criar e editar
  aceitam campos diferentes, mesmo parecidos.
- **Regra entre campos** vive na tabela (uma função que recebe os dois valores) —
  **nunca** uma função que consulta o servidor (essa é a validação de estado,
  seção 8).
- **Sem lógica de validação no JSX**: o componente exibe `fieldErrors`, e só.

**Campos da cena** (especificação proposta, a confirmar no PR do formulário):

| Campo | Regras | Observação |
|---|---|---|
| `title` | obrigatório, até `SCENE_TITLE_MAX_LENGTH`, sem caractere de controle | normalizado (espaços das pontas) na leitura |
| `description` | opcional, até `SCENE_DESCRIPTION_MAX_LENGTH`, sem caractere de controle exceto quebra de linha | campo de várias linhas |
| `episode` | obrigatório, inteiro positivo | a API guarda texto; a leitura converte uma vez (`parseEpisodeNumber`) |
| `recordDate` | opcional; se informada: `AAAA-MM-DD` com dia existente; e **não anterior a hoje, quando alterada** | seção 8; a cena sem data é o Null Object `unscheduledRecordDate` |
| `recordLocation` | opcional, até `RECORD_LOCATION_MAX_LENGTH`, sem caractere de controle | |
| etapa (`step`) | **não é digitada**: o seletor só oferece a próxima etapa válida | validada pela regra `canMove`, não por texto |

**Criar cena:** os campos acima, com `title` e `episode` obrigatórios; a cena
nasce na **primeira etapa** (não é um campo). **Atualizar cena:** os campos acima
**mais** a identidade da cena e a versão lida — e **nenhum campo que o formulário
não edita** (a API recebe só o que `sceneToJson` monta).

---

## 6. Um Só Formato de Erro de Validação

*(A validação sinaliza falha por `Result`, nunca por exceção. O que se mantém é a
**forma única** da falha.)*

Os caminhos de falha de entrada chegam ao **mesmo** objeto
([`ERROS.md`](ERROS.md#2-hierarquia-de-erros-por-domínio)):

```ts
{
  category: 'validation',
  kind: 'validation-failed',
  code: 'SFL-VAL-GEN-001',
  message: 'Corrija os campos destacados.',
  fieldErrors: {
    title: ['é obrigatório'],
    recordDate: ['a data de gravação não pode estar no passado'],
  },
}
```

| Origem da falha | Como chega | Quem converte |
|---|---|---|
| Regra da tabela (borda) | `validateFields` devolve `failure(ValidationError)` | o próprio `validateFields` |
| Função de leitura do tipo (domínio, forma) | `parse*` devolve `failure(ValidationError)` | a função de leitura |
| Resposta 400 do servidor, quando houver | `failureByStatus` | o adaptador (mantém os campos que o servidor apontar) |

**Regras:**

- **Todos os erros de uma vez.** `validateFields` coleta **todas** as violações
  de **todos** os campos; parar no primeiro obriga a pessoa a um ciclo de
  tentativa por campo.
- **A chave é o nome do campo do domínio** (`recordDate`, `title`) — o mesmo do
  formulário, e não o nome do elemento do HTML nem o da coluna do servidor.
- **Ordem determinística.** As chaves e as mensagens saem **na ordem em que a
  tabela as declara**, então duas execuções iguais produzem o mesmo resultado
  (e o mesmo texto para o teste e para a tela).
- **O valor rejeitado nunca vai à mensagem — nem ao log.** A mensagem diz *o que
  corrigir*, não *o que foi digitado* (`a data de gravação não pode estar no
  passado`, e não `2000-01-01 não pode estar no passado`). O log leva o **campo**
  e o **código**, nunca o valor
  ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)).
- **Exceção não é controle de fluxo do domínio.** A validação devolve `Result`
  ([`ERROS.md`](ERROS.md)); não existe `throw new Error('inválido')`.

---

## 7. Mensagens de Erro Acionáveis

A mensagem é a interface entre o sistema e quem tentou a operação inválida. O
critério: **uma pessoa sem conhecimento técnico do sistema consegue corrigir a
entrada só lendo a mensagem?**

- **Em português, sempre — de forma determinística.** O balão de validação
  **nativo** do navegador (`required`, `min`, `maxlength`) aparece **no idioma do
  navegador**, e não no do produto. Por isso o formulário usa
  **`noValidate`**: os atributos continuam existindo (para o teclado, o leitor de
  tela e o `maxLength`), mas **as mensagens são as do projeto**, vindas das
  regras. Nenhuma depende do idioma de quem usa.
- **O campo já está na chave do `fieldErrors`**, então a mensagem pode ser curta
  e sem repetir o nome: `title: ['é obrigatório']`.
- **Descreve o problema e orienta a correção**; onde "é inválido" não basta, a
  mensagem da regra é mais específica (`deve ter no máximo 120 caracteres`).
- **Sem jargão de implementação** — nome de função, formato de arquivo, "tipo
  inválido", expressão regular, texto de exceção do navegador: detalhe que não
  serve a quem usa e revela o interior do sistema.
- **A mensagem pode mudar sem nova versão**; o identificador de máquina é o
  `code` (`SFL-VAL-DAT-001`), nunca o texto.

### O que a API devolve nunca vai à tela

Uma resposta fora do esperado é **`MalformedResponse`** (categoria `integration`),
e a causa fica no log — a tela mostra uma mensagem **genérica**:

| Causa | O que a tela diz | O que o log leva |
|---|---|---|
| Corpo que não é JSON | "Recebemos uma resposta inesperada do servidor. Tente novamente." | evento, código, status, rota |
| Campo obrigatório ausente (`title`) | a mesma | o **nome** do campo ausente, não o corpo |
| Tipo errado (`step: "banana"`) | a mesma | o nome do campo |
| Valor fora do conjunto (`step: 99`) | a mesma | o nome do campo |
| Rede indisponível | "Sem conexão com o servidor. Tente novamente." | a causa (nome e mensagem) |

```text
// CORRETO — descreve e orienta
title: ['é obrigatório']
recordDate: ['a data de gravação não pode estar no passado']

// ERRADO — vago: não diz o que corrigir
"Dados inválidos"

// ERRADO — técnico: expõe implementação
"Unexpected token < in JSON at position 0"
"Cannot read properties of undefined (reading 'step')"
```

**Acessibilidade das mensagens** é parte do contrato: cada campo inválido recebe
`aria-invalid` e aponta sua mensagem por `aria-describedby`, e as mensagens são
renderizadas pelo componente de alerta (`role="alert"`,
[`ERROS.md`](ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)). O detalhe está em
[`INTERFACE.md`](../codigo/INTERFACE.md).

**Quando validar:** ao **enviar** (todos os erros de uma vez) e ao **sair do
campo**. Não se mostra erro enquanto a pessoa ainda digita pela primeira vez no
campo.

---

## 8. Validação de Estado no Caso de Uso

Regras que dependem do **estado do sistema** acontecem **depois** da borda, no
caso de uso, com acesso às portas e ao relógio. O resultado é um **erro tipado de
domínio**, mapeado pela tabela central — **nunca disfarçado de erro de campo**
quando o campo não é o problema.

| Pergunta | Onde | Falha |
|---|---|---|
| A transição é para a **próxima etapa**? | `createMoveScene`, com `canMove` | `rule-violation` (`InvalidTransition`) |
| A cena **ainda existe**? | o servidor responde 404 | `not-found` (`SceneNotFound`) |
| A cena **mudou desde que foi lida**? | o servidor responde 409 | `conflict` (`VersionConflict`) |
| A **data nova** não está no passado? | `createUpdateScene`, com a data de hoje do `Clock` | `validation` (`RecordDateInPast`), **junto ao campo** |

A última linha é "estado" porque precisa do **relógio**, mas o problema está **no
valor do campo**: por isso o erro é de validação e aparece junto a `recordDate`.
A regra de **"hoje"** vem do `Clock` injetado, e não de `new Date()`
([`VALORES.md`](../codigo/VALORES.md#6-datas-civis-e-o-hoje)).

### A data só é recusada quando é alterada

Os dados de partida têm **todas** as datas de gravação no passado. Se a regra
valesse sempre, **nenhuma cena existente poderia ser editada** sem antes trocar a
data. A regra é, então, sobre **escolher uma data nova**:

> Uma data de gravação é aceita quando **não foi alterada** em relação à
> persistida, **ou** quando é igual ou posterior a hoje.

```ts
// domain/scene/rule/DateChange.ts — o que a regra precisa saber
export interface DateChange {
  readonly persisted: CalendarDate;
  readonly next: CalendarDate;
  readonly today: CalendarDate;
}

// domain/scene/rule/isRecordDateUnchanged.ts
export const isRecordDateUnchanged: Rule<DateChange> = ({ persisted, next }) => next === persisted;

// domain/scene/rule/isRecordDateFromToday.ts
export const isRecordDateFromToday: Rule<DateChange> = ({ next, today }) => next >= today;

// domain/scene/rule/isRecordDateAcceptable.ts — a regra tem nome; sem `||`
export const isRecordDateAcceptable: Rule<DateChange> = anyOf([isRecordDateUnchanged, isRecordDateFromToday]);
```

Assim, abrir uma cena antiga e corrigir só o título **funciona**, e escolher uma
data nova no passado **é recusado**. Esta é uma decisão de produto registrada em
[`DECISOES.md`](../fundamentos/DECISOES.md), com a alternativa descartada
(validar sempre, o que bloquearia toda a base de partida).

**Por quê o tipo importa:** um erro de campo diz "corrija este valor"; um 404 ou
um 409 dizem "o mundo mudou" — e pedem **recarregar**, não corrigir. Misturar os
dois obriga a pessoa a ler o texto para descobrir o que aconteceu.

---

## 9. Nunca Confie no Que Veio de Fora

Toda entrada é validada **completamente** pelo cliente, seja qual for a origem —
inclusive a API, o armazenamento do navegador e o evento de arrastar.

- **Nenhum campo é usado sem passar pela fronteira**, inclusive os que "o
  servidor jamais devolve errado". O `unknown` é o tipo do que ainda não foi
  lido.
- **Campo desconhecido na resposta é ignorado**: a API é dona do próprio
  esquema e evolui. É o oposto de uma entrada digitada, que é recusada quando traz
  o que a operação não aceita. **Campo obrigatório ausente ou inválido é
  `MalformedResponse`**. A saída segue a mesma ideia: `sceneToJson` envia **só** os
  campos conhecidos, e nunca espalha (`...scene`) o objeto do domínio — o que
  evitaria reenviar um campo velho como `columnId`.
- **A validação do cliente é, aqui, a regra real**: o servidor de
  desenvolvimento não valida nada (nota do início). Um servidor de verdade
  **repete** a validação — o cliente nunca é caminho de segurança — e a
  resposta dele cai na mesma conversão (seção 6).
- **O que se envia ao servidor é derivado da mesma fonte**: o limite de
  tamanho, o formato da data e a obrigatoriedade são os da tabela de regras e das
  funções de leitura, sem segunda fonte para divergir
  ([`API.md`](API.md)).

---

## 10. Texto Livre — Validar Não é Sanitizar

- **Campo de texto livre** (`title`, `description`, `recordLocation`) **recusa
  caractere de controle** (tabulação, `\u0000`…): em linha única, qualquer um;
  no campo de várias linhas, qualquer um **exceto** a quebra de linha. O motivo
  é de **integridade**: um caractere de controle num título quebra a
  interface e, quando o texto chega a um log, é **injeção de log**
  ([`SEGURANCA.md`](SEGURANCA.md)).
- **Normalizar não é sanitizar.** O espaço **das pontas** é removido **uma vez**,
  na leitura (`parseSceneTitle`), para que `"  Cena  "` e `"Cena"` sejam o mesmo
  título — é normalização de forma, e **nunca remove conteúdo**.
- **A fronteira decide se aceita; não limpa.** O sistema **não sanitiza**: recusa
  o que não admite e guarda o resto como veio. A saída para a tela é **escapada
  pelo próprio React**, então não há HTML a sanitizar.
- **`dangerouslySetInnerHTML` é proibido**, e **nenhum dado da API vira `href`,
  `src` ou estilo** sem uma função de leitura própria. O React só escapa o que
  passa pelo caminho normal de renderização.
- **Se um dia o sistema aceitar HTML**, vale esta regra: *allowlist* de tags e
  atributos **no momento de salvar**, nunca *blacklist*, nunca "limpar na
  renderização" — e esta seção é reescrita no mesmo PR.
- **A data de hoje vem do `Clock` injetado**, também na validação: não há
  exceção declarada. A regra "não pode estar no passado" é de domínio e recebe
  `today` por parâmetro ([`VALORES.md`](../codigo/VALORES.md#5-relógio--dois-propósitos-dois-relógios)).

---

## 11. Validação é Coberta por Teste

Validação é cobertura de **prioridade alta** — primeira linha de defesa
([`TESTES.md`](TESTES.md)):

- **Uma regra, um teste** — `deve recusar quando o título está vazio`, `deve
  aceitar quando o título tem exatamente o tamanho máximo`. O caso feliz também:
  uma regra que recusa dado **válido** é um bug tão caro quanto a que deixa
  passar sujeira.
- **As regras são funções puras**, então o teste unitário as chama direto, **sem
  renderizar nada** e sem servidor:

  ```ts
  // tests/domain/scene/rule/isRecordDateAcceptable.test.ts
  it('deve aceitar quando a data não foi alterada, mesmo estando no passado', () => {
    // Preparar
    const change = { persisted: date('2000-01-01'), next: date('2000-01-01'), today: date('2026-11-27') };

    // Agir + Verificar
    expect(isRecordDateAcceptable(change)).toBe(true);
  });
  ```

- **O comportamento visível é teste de componente** — o erro aparece junto ao
  campo, com `role="alert"`, e **nenhuma requisição é feita** quando a validação
  falha.
- **Erro de estado tem teste no caso de uso**, não no formulário — um teste de
  formulário que precisa de um servidor simulado está testando a seção errada.
- **Erro de domínio (forma)** tem teste da função de leitura (`parseCalendarDate`)
  **e** um de componente mostrando o **mesmo** erro de campo.

| Teste | Garante | Tipo |
|---|---|---|
| Uma regra por teste, caso feliz incluído (`sceneFieldRules`) | cada regra recusa e aceita o que deve | Unitário |
| `validateFields` — vários campos inválidos | todos os erros de uma vez, na ordem da tabela | Unitário |
| `isRecordDateAcceptable` | data não alterada passa; data nova no passado é recusada; hoje é aceito | Unitário |
| `parseCalendarDate` | recusa `2025-02-30` e `2025-6-5`; aceita `2024-02-29` | Unitário |
| `sceneFromJson` | recusa `step: "banana"` e `step: 99`; ignora campo desconhecido; recusa campo obrigatório ausente | Unitário |
| `inputsAreValidated` | todo campo de texto tem `maxLength` | Arquitetura |
| `noAssertedJson` | nenhuma resposta é lida com `as` | Arquitetura |
| Componente: data no passado | mostra a mensagem junto ao campo, com `role="alert"`, e **não** chama a API | Componente |
| Componente: mensagem em português | o texto é o da regra, independentemente do idioma do navegador | Componente |
| Componente: mensagem sem o valor digitado | o valor rejeitado não aparece no texto | Componente |
| Contrato: erro de campo e erro de leitura têm o mesmo formato | borda e domínio produzem o mesmo `fieldErrors` | Contrato |

*(Entram na tabela de testes exigidos de [`TESTES.md`](TESTES.md).)*

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Gravar o que está nos campos sem validar (o código inicial) | `validateFields` antes de qualquer caso de uso (seção 4) |
| Resposta da API afirmada com `as Scene[]` | `sceneFromJson` lê `unknown` e devolve `Result` (seções 2 e 4) |
| Regra de formato dentro do componente ou do caso de uso | tabela de regras; função de leitura do tipo (seções 1 e 3) |
| `new Date(texto)` para validar ou comparar a data de gravação | `parseCalendarDate` e comparação de texto, com `today` do `Clock` (seção 8) |
| Mesma regra de formato no atributo HTML **e** no tipo, divergindo | o HTML valida o grosso; o tipo é a regra única (seção 3) |
| Validação improvisada no componente | ponto único por origem (seção 4) |
| Erro de estado mostrado como erro de campo | `not-found`/`conflict`/`rule-violation` com o tratamento da categoria (seção 8) |
| Erro de domínio (forma) com formato diferente do da borda | `ValidationError` com `fieldErrors`, venha de onde vier (seção 3) |
| Mostrar o valor digitado na mensagem de erro ou no log | só *o que corrigir*, nunca *o que foi digitado* (seção 6) |
| Mostrar o texto de exceção ou do JSON na tela | mensagem genérica; a causa vai ao log (seção 7) |
| Balão nativo do navegador como mensagem | `noValidate` e mensagens do projeto (seção 7) |
| `errors` em ordem não determinística | a ordem da tabela (seção 6) |
| Parar no primeiro erro | todos os erros de uma vez (seção 6) |
| `<input type="text">` / `<textarea>` sem `maxLength` | teto em todo texto livre, vindo da constante do domínio (seção 5) |
| Texto livre aceitando caractere de controle | recusa (seção 10) |
| "Sanitizar" texto livre por limpeza | normalizar as pontas; recusar o que não admite (seção 10) |
| `dangerouslySetInnerHTML`, ou dado da API em `href`/`src` | o React escapa; função de leitura própria para URLs (seção 10) |
| Validar a data sempre, bloqueando a edição de cenas antigas | só quando a data **é alterada** (seção 8) |
| Ler `data.current` do `dnd-kit` fora de `toDropTarget` | uma conversão só, na borda do evento (seção 4) |
| Espalhar `...scene` no corpo da requisição | `sceneToJson` envia só os campos conhecidos (seção 9) |
| Ponto de entrada novo sem linha na tabela da seção 2 | tabela atualizada no mesmo PR |
| Regra nova sem teste unitário, ou erro de campo sem teste de componente | teste por regra + componente no mesmo PR (seção 11) |

---

## Checklist

Antes de abrir um PR que mexe em entrada de dados:

- [ ] Todo ponto de entrada novo está na tabela da [seção 2](#2-pontos-de-entrada-externa)?
- [ ] O formulário passa por `validateFields`, e o campo tem entrada na tabela de regras?
- [ ] Toda resposta da API é lida por `*FromJson`, sem `as` sobre `.json()`?
- [ ] Todo `<input>`/`<textarea>` de texto tem `maxLength`, vindo da constante do domínio?
- [ ] A regra de formato real está na função de leitura do tipo, e o HTML valida só o grosso?
- [ ] A data de gravação é lida por `parseCalendarDate`, e a regra "não no passado" recebe `today` do `Clock`?
- [ ] A data só é recusada quando é alterada, e abrir uma cena antiga e mudar só o título funciona?
- [ ] Erro de estado (não encontrado, conflito) **não** aparece junto a um campo?
- [ ] O erro de campo sai no formato único, com `fieldErrors`, todos de uma vez e na ordem da tabela?
- [ ] A mensagem **não** contém o valor digitado nem texto de exceção, e é curta, em português, sem jargão?
- [ ] O formulário usa `noValidate`, e o campo inválido tem `aria-invalid` e `aria-describedby`?
- [ ] Texto livre recusa caractere de controle, e nenhum dado vira HTML, `href` ou `src` sem leitura?
- [ ] Cada regra nova tem teste unitário (inclusive o caso feliz), e o erro de campo tem teste de componente?
- [ ] Os testes `inputsAreValidated` e `noAssertedJson` continuam passando?
- [ ] Este documento descreve o estado atual (não o de quando nasceu)?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Validação **declarativa**: tabela de regras por campo e função de leitura por tipo | `if` em cada componente; biblioteca de formulários | nível 10 de `CONDICIONAIS.md`; a regra é dado, testável sem renderizar |
| Um só formato de erro de campo (`ValidationError` com `fieldErrors`), venha da tabela, da leitura ou do servidor | formatos diferentes por origem | a pessoa não deve distinguir quem recusou |
| Regra de formato real na função de leitura do tipo; o HTML valida o grosso | validar nos dois lugares | uma fonte para não divergir |
| `noValidate` e mensagens do projeto | balão nativo do navegador | mensagem em português determinística, independente do idioma do navegador |
| Valor rejeitado nunca na mensagem nem no log | devolver o que foi digitado | evita vazar dado e poluir o log |
| Resposta da API lida como `unknown`; campo desconhecido ignorado, ausente recusado | `as Scene[]` | o formato do servidor não pode vazar para a tela, e a API evolui |
| Data de gravação recusada **só quando alterada** | recusar sempre | a base de partida tem todas as datas no passado; recusar sempre impediria qualquer edição |
| Testes de arquitetura `inputsAreValidated` e `noAssertedJson` | confiar na revisão | `maxLength` ausente e `as` sobre a resposta compilam e não validam |
| Texto livre recusa caractere de controle, sem sanitizar | limpar o texto | integridade da interface e do log; recusar é mais honesto que alterar |

---

**[Segurança →](SEGURANCA.md)**
