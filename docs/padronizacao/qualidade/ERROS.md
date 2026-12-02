[← Índice](../../PADRONIZACAO_INDEX.md) · [← API.md](API.md)

# Erros — TypeScript / React

> **Escopo**: o tratamento de erros em **TypeScript e React**. A tese é que erro
> de domínio é **dado**, nunca exceção lançada. A exceção real é convertida em
> **duas portas** (ver
> [seção 3](#3-proibição-de-captura-genérica--e-as-duas-portas-de-conversão)): o
> adaptador, que converte o que é previsível, e a **última rede**, que registra
> o que ninguém previu. Os códigos de erro são garantidos por um **teste**, não
> por um arquivo de registro (ver
> [seção 8](#8-código-de-erro-legível-e-verificado-por-teste)).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto conceitual, não os nomes exatos exibidos. O
> comportamento do React e do navegador citado nas seções 3 e 8 foi verificado em
> execução. O **código** é em inglês; **comentários e documentação** são em
> português.
>
> **Documento relacionado**: [`VALIDACAO.md`](VALIDACAO.md).

Define a hierarquia de erro tipada por domínio de falha, a proibição de códigos
mágicos e de captura genérica.

## Sobre Este Documento

Erro de domínio é **dado**, nunca exceção lançada. Cada erro é um objeto
imutável que flui como valor dentro de `Result<T, E>` (ver
[`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md), nível 4) — nunca algo que herda
de `Error`, nunca algo pego com `catch` ao longo do domínio.

**Por quê isso, e não exceção lançada/capturada:**

- **A assinatura mente — e em TypeScript mais ainda.** TypeScript **não tem
  exceções verificadas**: nada na assinatura de `moveScene` diz que ela pode
  lançar, e o `catch (error)` entrega `unknown`. O chamador só descobre que a
  função pode falhar abrindo o corpo — a mesma bifurcação invisível que o
  `CONDICIONAIS.md` existe para eliminar. Uma `Promise<Scene>` também não diz
  que pode ser rejeitada. Com `Promise<Result<Scene, MoveSceneError>>`, a falha
  está no tipo, e o compilador obriga a tratá-la.
- **Custo e acoplamento.** Herdar de `Error` importa `stack`, `message` e o
  preenchimento da pilha em tempo de execução — custo pago a cada "transição
  inválida", que não é falha excepcional, é um resultado esperado do negócio.
- **Controle de forma.** Um objeto próprio tem campos nomeados no vocabulário do
  domínio, sem membro herdado e sem a armadilha de `instanceof` quebrar entre
  módulos duplicados.

Exceção real continua existindo — só não é erro de domínio: é o que o próprio
ambiente genuinamente lança (`fetch` que não alcança o servidor, `JSON.parse`
sobre texto inválido, um bug). Ela é tratada **na fronteira**, por uma de duas
portas (seção 3), e nunca atravessa o domínio.

---

## 1. Erros Sempre Tipados

Toda operação falível de domínio e de aplicação retorna `Result<T, E>` — nunca
valor sentinela (`-1`, `0`, `''`), nunca `undefined`, nunca uma exceção de
domínio lançada e capturada.

```ts
// CORRETO — a falha é um estado explícito, no tipo de retorno
export type MoveScene = (command: MoveSceneCommand) => Promise<Result<Scene, MoveSceneError>>;

// ERRADO — a gravação ignora o status e o `catch` não existe: a tela mostra a mudança como
// persistida mesmo quando o servidor respondeu 404 (foi o código inicial: `handleSave` do modal
// chamava `onUpdate` e `onClose` sempre, e um `fetch` rejeitado deixava o botão em "Salvando…")
const handleSave = async () => {
  setIsSaving(true);
  await fetch(url, { method: 'POST', body });
  onUpdate(editedScene);
  onClose();
  setIsSaving(false);
};
```

**Por quê:** `fetch` **resolve** a promessa com um 404 ou um 500 e só **rejeita**
em falha de rede. Quem não olha `response.ok` trata falha como sucesso; quem não
tem `try/catch` trata a falha de rede como bug da aplicação. São dois canais de
falha, e a assinatura de uma função que devolve `Result` os junta num só.

**Erro de programação não é erro de domínio.** `TypeError`, `RangeError` ou uma
asserção que falhou são **bugs**: não viram erro de domínio, não são "tratados" —
propagam até a última rede (seção 3, porta 2), são registrados como **críticos**
com o identificador da ação, e a tela mostra uma mensagem genérica de
recuperação.

---

## 2. Hierarquia de Erros por Domínio

Erros são organizados por **categoria de falha** — não por camada técnica. Cada
categoria é uma união própria, e cada caso concreto é um objeto nomeado pela
situação que ocorreu.

```ts
// domain/errors/DomainErrorShape.ts — o contrato mínimo de todo erro de domínio
export interface DomainErrorShape {
  readonly category: ErrorCategory;
  readonly kind: string;                                     // discriminante: nomeia a variante
  readonly code: string;                                     // ver seção 8
  readonly message: string;                                  // texto para o usuário; nunca com dado sensível
  readonly fieldErrors: Readonly<Record<string, readonly string[]>>; // campos a que o erro se refere; vazio se não há
}

// domain/errors/ErrorCategory.ts
export type ErrorCategory = 'not-found' | 'rule-violation' | 'conflict' | 'validation' | 'integration';

// domain/errors/notFound/NotFoundErrorShape.ts — a categoria fixa o `category` uma vez só
export interface NotFoundErrorShape extends DomainErrorShape {
  readonly category: 'not-found';
}

// domain/errors/notFound/SceneNotFound.ts — o caso concreto carrega os dados do caso, e o código literal
export interface SceneNotFound extends NotFoundErrorShape {
  readonly kind: 'scene-not-found';
  readonly code: 'SFL-NEN-SCN-001';
  readonly sceneId: SceneId;
}

// domain/errors/notFound/sceneNotFoundError.ts — a fábrica: o compilador a obriga a repetir o código do tipo
export const sceneNotFoundError = (sceneId: SceneId): SceneNotFound => ({
  category: 'not-found',
  kind: 'scene-not-found',
  code: 'SFL-NEN-SCN-001',
  message: 'Esta cena não existe mais. O quadro será atualizado.',
  fieldErrors: {},
  sceneId,
});

// domain/errors/notFound/NotFoundError.ts — a união da categoria; só ela muda quando surge um caso novo
export type NotFoundError = SceneNotFound | ProductionNotFound;

// domain/errors/DomainError.ts — a união das categorias; muda raramente
export type DomainError = NotFoundError | RuleViolationError | ConflictError | ValidationError | IntegrationError;

// ERRADO — herdar de Error amarra o erro ao throw/catch, à stack trace e ao `instanceof`
export class InvalidTransitionError extends Error {
  constructor(message: string) { super(message); }
}
```

Cada variante tem **dois arquivos**: o tipo (`SceneNotFound.ts`) e a fábrica
(`sceneNotFoundError.ts`) — uma peça por arquivo, como no resto do projeto
([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). O sufixo `Error` na fábrica evita dois
nomes que só diferem na caixa, que não convivem em macOS nem em Windows. A união da categoria é o único
arquivo editado por quem acrescenta um caso novo àquela categoria, e a união
raiz só muda quando surge uma **categoria** nova.

Categorias do projeto (lista de exemplo, não fechada — categoria nova nasce
quando um tipo novo de falha aparecer):

| Categoria | `category` | O que a interface faz | Exemplos |
|---|---|---|---|
| Não encontrado | `not-found` | informa e **recarrega** os dados | `SceneNotFound`, `ProductionNotFound` |
| Violação de regra | `rule-violation` | recusa a ação, sem alarde (é resultado esperado) | `InvalidTransition`, `SceneAlreadyFinished`, `RejectedByServer` |
| Conflito | `conflict` | informa e **recarrega** os dados | `VersionConflict` |
| Validação | `validation` | mostra a mensagem junto ao campo | `InvalidSceneTitle`, `InvalidEpisodeNumber` |
| Integração | `integration` | informa, permite **tentar de novo** | `NetworkFailure`, `UnexpectedStatus`, `MalformedResponse` |

O **comportamento por categoria é dado** (nível 1 de
[`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md)), numa única tabela tipada:
esquecer uma categoria não compila.

```ts
// domain/errors/categoryBehavior.ts
export const categoryBehavior: Record<ErrorCategory, CategoryBehavior> = {
  'not-found':      { retryable: false, logLevel: 'warn',  reloadsData: true  },
  'rule-violation': { retryable: false, logLevel: 'info',  reloadsData: false },
  'conflict':       { retryable: false, logLevel: 'warn',  reloadsData: true  },
  'validation':     { retryable: false, logLevel: 'info',  reloadsData: false },
  'integration':    { retryable: true,  logLevel: 'error', reloadsData: false },
};
```

> **Existe uma união fechada, e por isso existe despacho exaustivo.** Quem
> precisar de uma decisão por variante (por exemplo, qual mensagem de log
> acompanha cada erro) escreve uma tabela `Handlers<DomainError, …>`
> ([`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md), nível 3) — e uma variante nova
> que não entra na tabela **não compila**. Por padrão, a decisão é por
> `category` (dado), e não por `kind`.

**Por quê:** cada categoria dá nome de domínio à falha, e **o tratamento é dado
da categoria** (`categoryBehavior`) — quem recebe o erro decide por categoria,
nunca por texto de mensagem comparado.

---

## 3. Proibição de Captura Genérica — e as Duas Portas de Conversão

Nunca capture sem converter, e nunca deixe um `catch` decidir o que fazer com um
erro que não conhece. Toda captura trata o erro **exato** que o ambiente
genuinamente lança, e o converte.

A regra ideal seria capturar **uma vez**, no adaptador, e converter em erro de
domínio. Com **React e `async` isso não funciona sempre**, e a regra foi dividida
em duas portas, escolhidas pelo **canal por onde o erro chega**:

### Por que uma porta só não basta

1. **Dois canais de falha em `fetch`.** A promessa **rejeita** em falha de rede e
   **resolve** em 4xx/5xx. Um `try/catch` sozinho só vê o primeiro.
2. **O erro nasce fora de qualquer `try`.** Um erro lançado dentro de um *event
   handler*, de um `setTimeout` ou de uma promessa que ninguém aguardou **não
   passa por nenhum `try` do caso de uso**. E o **Error Boundary do React só
   captura erro de renderização** — não os de event handler nem os assíncronos.
   Foi verificado em execução: um erro lançado num `onClick`, dentro de um
   boundary, **não aciona o boundary** e chega ao navegador como evento `error` no
   `window`; um erro lançado na renderização aciona o boundary.

**Regra decorrente:** `try`/`catch` só existe em `infrastructure/**`. Nenhum
`catch` em `domain`, `application`, `presentation` nem `composition`.

### Porta 1 — Conversão no adaptador (erro **previsível**)

O que o ambiente **pode** falhar na fronteira é convertido, **uma vez**, no
adaptador, em erro de domínio — sem exceção atravessando para dentro:

```ts
// infrastructure/http/httpClient.ts — o único lugar que olha o `fetch` e nunca lança
export const httpClient: HttpClient = {
  request: async (request) => {
    try {
      const response = await fetch(request.url, request.init);
      return await resultFromResponse(response);   // 4xx/5xx → erro de domínio, pelo registro de status
    } catch (error: unknown) {
      return failure(toNetworkFailure(error));     // rede, `json()` inválido → erro de domínio
    }
  },
};
```

Aplica-se a: falha de rede, status 404/409/422/5xx, corpo que não é JSON, corpo
que não tem o formato esperado (`MalformedResponse`). Cada um vira um erro de
domínio com **mensagem útil**, não um "erro" genérico.

O que está **fora** do erro: a **interrupção voluntária** (`AbortError`, quando
uma requisição é cancelada por **nós** — um pedido superado, a tela que desmonta)
não é falha: vira `superseded`, sem tela e sem log de erro. E uma **escrita**
abortada ou com prazo estourado tem **desfecho desconhecido** (o servidor pode
tê-la aplicado, verificado): recarrega-se, e nada é repetido sozinho — ver
[`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#6-cancelar-não-é-desfazer).

> **Limite honesto:** a validação do lado do cliente ("este título está vazio")
> não impede o servidor de recusar o mesmo dado. O servidor é a rede de
> segurança, e a resposta dele cai na mesma conversão: um 400 vira
> `ValidationError`, com a mesma forma da validação local — **o usuário não
> distingue quem recusou** (ver seção 6).

### Porta 2 — A última rede (erro que ninguém previu)

O que é bug ou chegou por um canal sem `try` **não é capturado e convertido em
domínio**: ele atravessa até a **última rede**, que o **registra como crítico** e
mostra uma tela de recuperação. Há **exatamente um** ponto por canal:

| Canal | Mecanismo | Arquivo | O que faz |
|---|---|---|---|
| Erro de **renderização** | Error Boundary | `presentation/app/AppErrorBoundary.tsx` | mostra a tela de recuperação e registra o evento crítico |
| Erro **síncrono fora de `try`** (event handler, `setTimeout`) | evento `error` do `window` | `infrastructure/browser/captureGlobalErrors.ts` | registra o evento crítico |
| **Promessa rejeitada** sem tratamento | evento `unhandledrejection` do `window` | `infrastructure/browser/captureGlobalErrors.ts` | registra o evento crítico |

```ts
// infrastructure/browser/captureGlobalErrors.ts — não trata, não decide nada: só registra e deixa o navegador seguir
export const captureGlobalErrors = (target: Window, log: LogRecorder): void => {
  target.addEventListener('error', (event) => logCritical(log, 'app.uncaught_error', errorFields(event.error)));
  target.addEventListener('unhandledrejection', (event) => logCritical(log, 'app.unhandled_rejection', errorFields(event.reason)));
};
```

```tsx
// ERRADO — captura genérica que engole: nenhuma das duas camadas sabe que aconteceu
try { await saveScene(scene); } catch { /* ignora */ }
promise.catch(() => {});

// ERRADO — captura genérica relançando outra exceção: o chamador não tem como tratar por tipo
try { return await fetchScenes(); } catch (e) { throw new Error('falha ao carregar'); }
```

> **O Error Boundary é a única classe do projeto.** O React ainda exige uma
> classe para capturar erro de renderização (`getDerivedStateFromError`); não há
> equivalente em função. É uma exceção consciente à regra de funções, registrada
> em [`DECISOES.md`](../fundamentos/DECISOES.md), e o arquivo é escrito para
> **não conter regra**: renderiza a tela de recuperação e chama o log.

### Outras proibições

- **`throw`** em `domain` e em `application`. O que quebra ali é bug, e o bug
  aparece sozinho como `TypeError`.
- **`catch` vazio**, ou que só faz `console.error(error)` — o log passa pela
  porta ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)).
- **`catch (error: any)`** — o tipo é `unknown` (e o `strict` já o impõe); a
  conversão de `unknown` para erro de domínio acontece **em uma função própria**
  (`toNetworkFailure`), não espalhada.
- **Promessa sem tratamento ("flutuante")**: toda promessa é aguardada, devolvida
  ou convertida em `Result`. A regra de lint que a acusa é configurada em
  [`BUILD.md`](BUILD.md).
- **`.catch(() => {})`** e `try { … } catch { }` sem conversão.
- **`alert()`** e `window.confirm()` para falha — o erro vai para a tela por um
  componente ([seção 5](#5-a-interface-traduz-o-erro-para-a-tela)).
- **Mais de um ponto por canal da última rede**: um segundo `addEventListener('error')`
  ou um segundo boundary global, em qualquer outro lugar, é rejeitado em revisão.

**Por quê:** `catch (e)` sem tipo não diz qual falha aconteceu — some a distinção
entre "o servidor recusou" (negócio) e "a rede caiu" (infraestrutura) exatamente
no ponto em que ela precisa existir.

---

## 4. Nunca Descarte a Informação Original

Ao converter uma exceção do ambiente, a **causa original** vai para o **log**,
com a pilha — **nunca** para a tela, e **nunca** descartada:

```ts
// CORRETO — o log leva o evento, o código e a causa (nome, mensagem e pilha)
logAt(log, 'error', 'scene.save_failed',
  logFieldOf('actionId', actionId),
  logFieldOf('code', error.code),
  logFieldOf('causeName', cause.name),
  logFieldOf('causeMessage', cause.message));

// ERRADO — só a mensagem solta; a causa e o contexto se perdem
console.log('falha: ' + error.message);

// ERRADO — a causa vai para a tela: expõe a URL, o formato do servidor, o texto do navegador
setMessage(String(error));
```

**Exceção a esta regra — o que a resposta traz.** O **corpo** de uma resposta de
erro e o **corpo** da requisição **não vão para o log**: podem carregar dado de
quem usa o sistema, e o log, ao contrário do banco, circula em arquivo de
suporte. O log leva o **método, o caminho, o status e o código** — o suficiente
para reproduzir. A regra de [`SEGURANCA.md`](SEGURANCA.md) prevalece sobre a de
"causa completa" sempre que houver conflito.

Para um erro de domínio produzido **sem causa de infraestrutura** (uma transição
inválida), não existe exceção: os dados do caso (`from`, `to`) **são** o
diagnóstico.

**Por quê:** "algo falhou" é exatamente o tipo de erro que não dá pista de por
onde procurar — e o identificador da ação só ajuda quem investiga se o log tem a
causa.

---

## 5. A Interface Traduz o Erro para a Tela

`Result<T, E>` flui até a borda da interface **sem conversão**; a tradução
`DomainError` → o que o usuário vê é **única e central**, nunca um `catch` em
componente nem uma mensagem escolhida dentro de cada um.

```tsx
// presentation/scene/detail/useSaveScene.ts — o hook é o único ponto que resolve o Result para estado de tela
const save = async (command: UpdateSceneCommand): Promise<void> =>
  (await updateScene(command)).resolve(
    (scene) => dispatch(sceneSaved(scene)),
    (error) => dispatch(saveFailed(error)),   // a mudança NÃO é refletida na tela: só a mensagem
  );

// presentation/common/ErrorMessages.tsx — o único componente que mostra erro: lista de zero ou um alerta
export const ErrorMessages = ({ ids, messages }: ErrorMessagesProps) => (
  <>{messages.map((message, index) => <p key={ids[index]} id={ids[index]} role="alert">{message}</p>)}</>
);   // `ids` liga cada mensagem ao campo, por `aria-describedby` — ver codigo/INTERFACE.md §7
```

**A interface nunca mostra como salvo o que não foi.** Quando a gravação falha, o
estado da tela **não** é atualizado como se tivesse sido bem-sucedida — a
mensagem aparece, o modal permanece aberto e o botão volta a estar disponível.
É o contrário do que o código inicial fazia (a mudança aparecia como feita e se
perdia ao recarregar).

| Categoria | O que a tela faz |
|---|---|
| `not-found`, `conflict` | mostra a mensagem e **recarrega** os dados (`reloadsData`) |
| `rule-violation` | recusa a ação (o cartão volta, o botão não age), sem mensagem de erro de sistema |
| `validation` | mostra cada mensagem junto ao **campo** (`fieldErrors`) |
| `integration` | mostra a mensagem e oferece **tentar de novo** (`retryable`) |

O comportamento sai de `categoryBehavior`, **sem `if` na interface**: o hook lê o
dado da categoria. O texto vem de `error.message`, escrito em português **onde o
erro nasce** (a fábrica); a mensagem **nunca** repete o corpo da resposta nem
dado do usuário.

> O produto é monolíngue. Se houver um segundo idioma, a decisão muda: a
> mensagem passa a ser uma chave resolvida por tabela, e isso entra em
> [`DECISOES.md`](../fundamentos/DECISOES.md).

**Por quê:** nenhum componente decide o próprio tratamento de erro — o código
inicial mostrava erro de carregamento em lugar nenhum, e a falha de gravação
parecia sucesso.

---

## 6. Validação de Entrada vs. Erro de Domínio

Erros de **validação de campo** (título vazio, formato de data inválido) são
`ValidationError`, e carregam o campo em `fieldErrors`. Erros de **domínio**
(regra de negócio violada) são variantes de outra categoria e viram o tratamento
da **sua** categoria. Nunca misture os dois na mesma variante — título vazio não
é a mesma categoria de falha que "transição inválida".

**Um só formato, venha de onde vier.** O `ValidationError` produzido pela
validação do formulário e o produzido pela resposta 400 do servidor têm a **mesma
forma** (`fieldErrors`): a tela os mostra do mesmo jeito, e o usuário não
distingue quem recusou.

**Caso de fronteira:** o servidor devolve uma cena com `step: 99`. Passa por um
número válido, mas só o domínio sabe que não existe etapa 99. Isso **não** é erro
de validação do usuário: é uma **resposta malformada** do servidor, e
`sceneFromJson` devolve `MalformedResponse` (categoria `integration`) — a
interface não oferece "corrigir o campo", porque não há campo a corrigir. A
divisão completa (borda, domínio, estado) está em [`VALIDACAO.md`](VALIDACAO.md).

---

## 7. Log de Erro Estruturado

Todo tratamento de erro é registrado com **contexto estruturado** (evento,
identificador da ação, código, categoria), nunca apenas a mensagem solta. O log
passa pela porta única do projeto
([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)), e o **nível sai da
categoria** (`categoryBehavior.logLevel`):

```ts
// CORRETO — evento estável, campos nomeados, nível vindo da categoria; sem corpo de resposta
logAt(log, logLevelOf[error.category], 'scene.move_rejected', logFieldOf('actionId', actionId), logFieldOf('code', error.code));
// → 2026-11-27T14:03:11.221Z WARN  [a1b2…] scene.move_rejected code=SFL-REG-STP-001 category=rule-violation

// ERRADO — mensagem solta, sem contexto
console.warn(error.message);
```

**Dado sensível nunca entra no log nem na mensagem.** O texto de `message` não
repete o corpo da resposta nem o conteúdo digitado pelo usuário, e o log aplica a
máscara por nome de campo de
[`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md). A mensagem é escrita **onde
o erro nasce**, sem dado do usuário — assim nenhum consumidor posterior vaza por
esquecimento.

---

## 8. Código de Erro Legível e Verificado por Teste

Toda variante concreta de erro de domínio carrega um **código estável**, no
formato:

```text
SFL-<CATEGORIA>-<ÁREA>-<SEQUENCIAL>
```

- **`SFL`** — prefixo do projeto (Studio Flow), para que o código seja
  reconhecível num log ou num chamado.
- **`<CATEGORIA>`** — 3 letras, a natureza da falha: `VAL` validação, `NEN` não
  encontrado, `REG` regra de negócio, `CNF` conflito, `INT` integração (rede,
  status inesperado, resposta malformada), `UNX` inesperado (a última rede).
  **Lista de exemplo, não fechada.**
- **`<ÁREA>`** — 3 letras, onde o erro nasce: `SCN` cena, `PRD` produção, `STP`
  etapa, `DAT` data, `NET` rede, `GEN` genérico. **Também aberta** — conceito
  novo no domínio é área nova.
- **`<SEQUENCIAL>`** — 3 dígitos, desambigua dois erros da mesma categoria+área.
  **Nunca reaproveitado**: se uma variante é removida, o sequencial dela não
  volta.

O código é **um tipo literal na própria variante** e a fábrica o repete; como a
fábrica devolve o tipo da variante, **o compilador a obriga a usar o mesmo código**
— um código diferente na fábrica não compila.

```ts
// domain/errors/ruleViolation/InvalidTransition.ts
export interface InvalidTransition extends RuleViolationErrorShape {
  readonly kind: 'invalid-transition';
  readonly code: 'SFL-REG-STP-001';        // o literal é o que o teste lê
  readonly from: StepId;
  readonly to: StepId;
}
```

### Sem arquivo de registro — o teste é o registro

Registrar cada código num arquivo à parte foi **descartado** (decisão em
[`DECISOES.md`](../fundamentos/DECISOES.md)): um registro manual envelhece. A
garantia mecânica vem de um teste que **percorre as variantes**. Como tipos
somem em execução, não há como "perguntar" quais variantes existem; o teste lê
os **arquivos** de `domain/errors/` com a API do compilador e extrai o literal da
propriedade `code` de cada variante:

```ts
// tests/architecture/errorCodes.test.ts — esboço do mecanismo
// 1. lê cada arquivo de `src/domain/errors/**`;
// 2. de cada interface com uma propriedade `code` de tipo literal, extrai o texto;
// 3. falha se algum código (a) não casa com /^SFL-[A-Z]{3}-[A-Z]{3}-\d{3}$/ ou (b) aparece duas vezes.
```

O mecanismo foi verificado: ele acusa o código fora do formato e o código
repetido entre duas variantes. Uma variante nova sem `code`, com código repetido
ou fora do formato **quebra a suíte** — o que o registro em Markdown só prometia.

**Por quê:** o formato (categoria + área) já reduz onde procurar antes de abrir
qualquer código — e quem vê o código num log, numa tela de suporte ou num chamado
não deveria precisar abrir o repositório para saber a natureza dele.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Erro de domínio herdando de `Error` | objeto imutável que implementa a forma da categoria — dado puro (seção 2) |
| Função devolvendo `undefined`/`null` para "não encontrado" | `Result<T, E>` com `NotFoundError` (seção 1) |
| `throw`/`catch` como controle de fluxo | `failure(...)` / `.resolve(...)` (seção 1) |
| `fetch` sem olhar `response.ok` | o adaptador converte o status em erro de domínio (seção 3, porta 1) |
| `try/catch` fora de `infrastructure` | o adaptador converte; o resto trabalha com `Result` (seção 3) |
| `catch` vazio, `.catch(() => {})`, promessa sem tratamento | converter em `Result` ou deixar subir até a última rede (seção 3) |
| Confiar no Error Boundary para erro de event handler e de `async` | `captureGlobalErrors` — o boundary só cobre renderização (seção 3, porta 2) |
| Mais de um ponto por canal da última rede | exatamente um por canal (seção 3) |
| `TypeError` tratado como erro de domínio | é bug: propaga e vira crítico com o id da ação (seção 1) |
| `console.error(e)` / `console.log(e.message)` | o log passa pela porta, com contexto e causa (seção 7) |
| `String(error)` ou `error.message` do navegador na tela | `error.message` de domínio, escrito onde o erro nasce (seção 5) |
| Corpo da resposta ou da requisição no log ou na mensagem | método, caminho, status e código (seção 4) |
| Tela atualizada como salva quando a gravação falhou | o estado só muda com a confirmação; a mensagem aparece (seção 5) |
| Componente escolhendo o próprio tratamento de erro | `categoryBehavior`, lido pelo hook (seção 5) |
| Validação de campo e erro de domínio na mesma variante | categorias distintas (seção 6) |
| Variante nova sem `code`, ou com código repetido | `SFL-<CAT>-<ÁREA>-<SEQ>`; o teste `errorCodes` falha (seção 8) |
| Registro de códigos num Markdown mantido à mão | o teste lê as variantes (seção 8) |
| Sequencial reaproveitado de variante removida | sequencial nunca volta a ser usado |
| `alert()` para mostrar falha | `ErrorMessages`, com `role="alert"` (seção 5) |

---

## Checklist

- [ ] Toda função falível de domínio e de aplicação retorna `Result<T, E>`, sem `undefined` nem exceção de domínio?
- [ ] Os erros de domínio são objetos de uma categoria, nenhum herdando de `Error`?
- [ ] Cada variante tem tipo, fábrica e entrada na união da categoria?
- [ ] Nenhum `try/catch` fora de `infrastructure`, e nenhum `throw` em `domain`/`application`?
- [ ] O adaptador converte falha de rede **e** status 4xx/5xx **e** corpo inválido, e nunca lança?
- [ ] Toda promessa é aguardada, devolvida ou convertida em `Result`?
- [ ] Existe um único ponto por canal da última rede (boundary, `error`, `unhandledrejection`)?
- [ ] O log leva evento, código, categoria e identificador da ação, e o nível vem da categoria?
- [ ] Nenhum corpo de resposta/requisição nem dado do usuário em mensagem ou log?
- [ ] A tela não mostra como salvo o que falhou, e o erro aparece num componente com `role="alert"`?
- [ ] Erro de validação e erro de domínio estão em categorias distintas, com o mesmo formato venha de onde vier?
- [ ] Toda variante nova tem `code` literal no formato `SFL-<CAT>-<ÁREA>-<SEQ>` e o teste `errorCodes` passa?
- [ ] O sequencial novo não colide com nenhum da mesma categoria+área?

---

**[API ←](API.md)**
