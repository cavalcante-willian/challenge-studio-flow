[← Índice](../../PADRONIZACAO_INDEX.md) · [← SEGURANCA.md](SEGURANCA.md)

# Testes — TypeScript / Vitest / React Testing Library

> **Escopo**: a política de testes para **TypeScript + Vitest + React Testing
> Library**. A tese é que a suíte é **contrato de comportamento**, não métrica de
> linha. O oráculo são as **regras do README do desafio**; o servidor é
> **real** nos testes de integração; e há uma seção que consolida os testes que
> os outros documentos exigem. Ver [Ferramental e Premissas](#ferramental-e-premissas).
>
> **Nota sobre exemplos**: os trechos de código e nomes de teste abaixo são
> ilustrativos — a regra normativa é o texto conceitual. O comportamento do
> `json-server` em processo, da ordem embaralhada e da detecção de testes
> focados foi **verificado em execução**. O **código** é em inglês; **os nomes
> dos testes, os comentários e a documentação** são em português.

Define como a suíte de testes é tratada como contrato de comportamento:
prioridade de cobertura por superfície de risco, tipos de teste e seus limites,
servidor real em integração, nomenclatura, fixtures, cobertura mínima, execução
local, as regras do README como oráculo, estrutura de um teste, substitutos de
fronteira, determinismo — e o **inventário dos testes que o resto da
padronização exige**.

**Ferramental:**

| Para quê | Ferramenta | Observação |
|---|---|---|
| Executor e ciclo de vida | **Vitest** — `describe`, `it`, `it.each` | integra com a configuração do Vite; ambiente `jsdom` |
| Asserções | `expect` do Vitest e os *matchers* do `@testing-library/jest-dom` | **uma** biblioteca de asserção em todo o projeto |
| Componentes | **React Testing Library** e `@testing-library/user-event` | consulta pelo que a pessoa vê (papel, rótulo, texto) |
| Servidor | **`json-server` real**, em processo, em porta aleatória | a mesma ferramenta do desafio; ver [seção 4](#4-o-servidor-real-em-testes-de-integração) |
| Tipos | `tsc -b` | os testes de tipo (`@ts-expect-error`) são verificados pelo compilador |

`describe`, `it`, `expect` são API de ferramenta e ficam em inglês; o que é do
projeto (o texto dos nomes de teste, os comentários de fase) é em português.

---

## Ferramental e Premissas

| Tema | Regra |
|---|---|
| Framework | Vitest (`it`, `it.each`) |
| Asserção | `expect` + `jest-dom` — **uma** biblioteca |
| Comando | `pnpm test` (ver [seção 9](#9-execução-local)) |
| Servidor de integração | **`json-server` real em processo**, dados em memória, porta aleatória; **sem servidor fixo** e sem rede externa |
| Dados do teste | cópia **em memória** de `data/api.json`, reiniciada antes de cada teste; **o arquivo do projeto nunca é alterado** |
| Oráculo | as **regras do README** ([seção 10](#10-as-regras-do-readme-como-oráculo)); o código inicial não é referência confiável |
| Relógio | **`Clock` injetado**; relógio fixo no teste |
| Gate de merge | `pnpm test`, `pnpm lint` e `pnpm build` ([`CICD.md`](CICD.md#2-gate-de-merge)) + checklist do PR |
| Substituto de módulo | **`vi.mock` e `vi.spyOn` sobre código do projeto são proibidos** (são *mock* de detalhe) |

---

## 1. Testes Como Contrato, Não Como Métrica de Linha

"Os testes passam" só tem valor se cobrir exatamente os pontos onde erros
silenciosos são mais prováveis e caros. A cobertura de 100% é o piso
([seção 8](#8-cobertura-mínima)), mas ela só mede linha executada: o que faz o teste
valer é o comportamento crítico que ele prova.

**O que faz um teste ser contrato:**

- **Ele falharia se o comportamento mudasse.** A pergunta de revisão: se alguém
  quebrar silenciosamente esta regra, este teste fica vermelho? Teste que passa
  independente do que o código faz é documentação decorativa. *(Não há
  ferramenta de mutação neste projeto; a pergunta é feita por quem revisa.)*
- **Ele verifica comportamento observável** — o que a pessoa vê, o que o caso de
  uso devolve, o que foi enviado ao servidor — nunca caminho interno
  ([seção 6](#6-nunca-teste-detalhes-de-implementação)).
- **Ele expressa a regra em linguagem de domínio**, para que ler o teste seja
  ler a especificação ([seção 5](#5-nomenclatura-de-testes)).

**O que a métrica de linha não diz:** quantas condições de borda existem, se o
`expect` confere o campo certo, se o teste falharia com dados diferentes. Linha
coberta é necessária, não suficiente.

**Por quê:** aqui os erros mais caros não explodem — uma tela que mostra como
salva uma mudança que o servidor recusou, uma data que muda de dia conforme o
fuso, uma resposta lenta que chega depois da nova e a sobrescreve. O código
inicial tinha **todos** esses defeitos e **nenhum** teste que os apanhasse (não
havia nenhum teste). Meta de porcentagem produz o efeito inverso do desejado:
teste escrito para satisfazer número, não para capturar comportamento.

---

## 2. Prioridade de Cobertura

A cobertura é priorizada pela **superfície de risco** — onde um erro silencioso
é mais provável e mais caro:

| Prioridade | Área | Motivo |
|---|---|---|
| **Crítica** | `canMove`, `placeScene` e os casos de uso `moveScene`/`updateScene` (a transição só para a etapa seguinte; o carimbo da atualização) | são as regras do README; erro aqui corrompe o quadro |
| **Crítica** | Falha de gravação: a tela **não** reflete o que o servidor recusou | o defeito mais grave do código inicial |
| **Crítica** | `httpClient` e os adaptadores de cena (status, rede, resposta malformada, verbo certo) | a fronteira com um sistema que não controlamos |
| **Crítica** | O instante e os carimbos (`parseInstant`, `placeScene`, `systemInstantSource`) | o defeito de data do código inicial, e um carimbo que só o sistema escreve |
| **Alta** | Reordenação e criação de cena (posição, persistência, rollback) | as duas funcionalidades novas |
| **Alta** | `readNewScene`, `readSceneChanges`, regras de campo e `sceneFromJson` | primeira linha de defesa |
| **Alta** | Corrida de respostas e cancelamento ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)) | controles que falham em silêncio |
| **Média** | Estado do quadro (reducer), carregamento e erro de carregamento | orquestração |
| **Média** | Log, máscara de campo e captura global de erros | só aparece quando algo deu errado |
| **Baixa** | Componentes de layout e primitivos de interface (`Button`, `Card`) | delegam; cobertos pelos testes de componente das telas |

**Como usar a tabela:**

- **Risco = probabilidade × custo.** Persistência e regra do README aparecem no
  topo porque ambas as metades são altas.
- **Área fora da tabela é julgada pela mesma régua** — nova superfície entra na
  tabela **no mesmo PR** que a cria.
- **A prioridade decide onde escrever teste primeiro**, não onde escrever
  *apenas*.

**Por quê:** esforço de teste é finito; distribuído uniformemente, atinge com a
mesma profundidade o que tem alto risco e o que não tem.

---

## 3. Tipos de Teste

| Tipo | Quando usar | Mecanismo | Exemplo |
|---|---|---|---|
| **Unitário** | Lógica pura: domínio, caso de uso com fakes, leitura de tipo | Vitest, sem DOM | `canMove.test.ts`, `createMoveScene.test.ts` |
| **Componente** | O que a pessoa vê e faz numa tela ou peça | Testing Library + `jsdom`, com a porta **fake** | `SceneDetailModal.test.tsx` |
| **Integração** | Adaptador contra o **servidor real**; o relógio em vários fusos | `json-server` em processo, em ambiente **`node`** | `httpSceneGateway.test.ts` |
| **Contrato** | Forma pública: formato do erro, papéis de acessibilidade, o que a porta promete | Vitest; suíte compartilhada entre fake e real | `sceneGatewayContract.test.ts` |
| **Jornada (E2E)** | Fluxo completo: carregar → mover → recarregar | a aplicação montada pela composição, servidor real | `moveAndReload.test.tsx` |
| **Assíncrono** | Corrida, cancelamento, ordem de resposta | promessas controladas à mão (`deferred`) | `useScenes.race.test.tsx` |
| **Arquitetura** | Regra de dependência, um export por arquivo, códigos de erro | teste sobre a árvore sintática do compilador | `dependencyRule.test.ts` |
| **Tipo** | O compilador **recusa** o que deve recusar | `// @ts-expect-error`, verificado por `tsc -b` | `matchKind.types.test.ts` |
| **Desempenho/estrutura** | Número já medido (renderizações de um cartão) | `React.Profiler` | `boardRenders.test.tsx` |

**O que cada tipo cobre — e o que não cobre:**

| Tipo | Detecta | Não detecta |
|---|---|---|
| Unitário | Regra de domínio, decisão, leitura de tipo | Contrato HTTP, comportamento de tela |
| Componente | O que aparece, o que se pode fazer, acessibilidade | Rede real, layout e geometria (o `jsdom` não os tem) |
| Integração | Verbo, rota, status, corpo, falha de rede de verdade | Comportamento visual |
| Contrato | Divergência entre o fake e o adaptador real; forma do erro | Regras internas de negócio |
| Jornada | Orquestração entre camadas, persistência de ponta a ponta | Casos de borda individuais (caro demais) |
| Assíncrono | Resposta velha sobrescrevendo a nova; estado após cancelar | Correção funcional da regra (isso é unitário) |

**Limite reconhecido — o arrastar.** O `dnd-kit` depende de geometria e de
eventos de ponteiro reais, que o `jsdom` **não tem**. A **regra** do arrastar
(`canMove`, onde a cena fica) é totalmente testável como função pura, e o
**resultado** (a coluna certa, a persistência) é testável na jornada. O que
**não** é coberto sem navegador real é a **experiência visual** — por exemplo, o
"piscar" da coluna durante o arrastar. Cobri-la exige um navegador real
(`Playwright`), **adotado** (dependência nova, registrada em
[`DECISOES.md`](../fundamentos/DECISOES.md); o *runner* traz o Chromium). Antes dele, a coluna é escrita **sem
estado próprio** (a regra mora no domínio), o que remove a **causa** do piscar,
e o limite fica declarado na tabela de riscos do PR.

**Regras:**

- **O tipo errado é caro nos dois sentidos.** Jornada testando a regra de
  transição é lenta e opaca onde o unitário é rápido e exato; teste de componente
  que "testa" o adaptador com um `fetch` simulado só confirma que o simulado foi
  configurado.
- **Os tipos sobem na cadeia, não substituem uns aos outros.** Unitários são a
  maioria; integração cobre as fronteiras reais; contrato protege quem consome;
  jornada é o fio mínimo que prova que as camadas se conectam.
- **Jornada não é meta de quantidade.** Uma por jornada real.
- **Teste de componente injeta a porta fake**, por um provider, e nunca sobe o
  servidor: o que ele verifica é a tela. Quem verifica o servidor é a integração.
- **Testa-se pela porta pública** — a função exportada, o componente com suas
  props, o provider — e nunca pelo arquivo interno de um adaptador.

**Por quê:** cada tipo é uma pergunta diferente. "A transição só vai para a etapa
seguinte?" é unitário; "o servidor recebe `PATCH` e não `POST`?" é integração;
"a tela mostra o erro e não fecha o modal?" é componente. Responder com o teste
errado produz suíte verde que não cobre o que precisa.

---

## 4. O Servidor Real em Testes de Integração

Testes de integração que tocam o servidor usam um **servidor real, nunca
simulado por `fetch` falso**: o próprio **`json-server`**, **em processo**, com
os dados do desafio **em memória**, numa **porta aleatória**. (Isto vale **só
para os testes**: na execução normal, o `json-server` grava em `data/api.json` e os
dados sobrevivem à reinicialização — [`API.md`](API.md#um-conjunto-de-dados-nenhum-usuário--limitação-do-desenho).)

```ts
// tests/server/startTestServer.ts — sobe o servidor real, só em memória
export const startTestServer = async (seed: SeedData): Promise<TestServer> => { /* … */ };

// CORRETO — o adaptador conversa com o servidor de verdade
// tests/infrastructure/scene/httpSceneSaver.test.ts
it('deve gravar com PATCH quando a cena existe', async () => {
  // Preparar
  const server = await startTestServer(seed());
  const saver = httpSceneSaver(httpClient, server.baseUrl);

  // Agir
  const result = await saver.save(aScene({ id: aSceneId('2'), title: 'Novo título' }));

  // Verificar
  expect(await server.sceneTitle('2')).toBe('Novo título');
  expect(isSuccess(result)).toBe(true);
});

// ERRADO — `fetch` simulado: o teste passa mesmo que o adaptador use o verbo errado
vi.stubGlobal('fetch', vi.fn(async () => new Response('{}', { status: 200 })));
```

**Por quê servidor real:** foi verificado que o `json-server` responde `404` a
`POST /scenes/:id` e `200` a `PATCH`/`PUT` na mesma rota. O código inicial
gravava com `POST`, e **um `fetch` simulado que devolve 200 teria deixado esse
defeito passar**. Só um servidor de verdade reprova o verbo errado, a rota
errada e o corpo errado. Foi verificado também que o servidor sobe em porta
aleatória, **em memória** (o `data/api.json` do projeto não é tocado) e que
`setState` o reinicia entre testes.

**Regras:**

- **Os dados são da cópia em memória**, reiniciada **antes de cada teste**
  (`server.reset()`). Nenhum teste depende do que outro deixou.
- **O arquivo `data/api.json` nunca é escrito pelos testes.**
- **Porta aleatória**: nunca a 3001 do desenvolvimento.
- **A falha de rede é real**: o teste **encerra** o servidor antes da chamada e
  confere que o adaptador devolve `NetworkFailure`, em vez de lançar.
- **Um servidor por arquivo de teste**, aberto no `beforeAll` e fechado no
  `afterAll`; a cópia de dados, reiniciada no `beforeEach`.
- **O arquivo roda em ambiente `node`, e não em `jsdom`** (`// @vitest-environment node`
  na primeira linha). Verificado: o `fetch` real do Node **recusa** o `AbortSignal` do
  `jsdom` (`TypeError: RequestInit: Expected signal … to be an instance of
  AbortSignal`), e como todo pedido do cliente leva sinal de prazo e de
  cancelamento ([`API.md`](API.md#4-pipeline-da-requisição)), um teste de adaptador
  em `jsdom` falharia por motivo que não é do código. Testes de componente seguem
  em `jsdom`, com a porta fake.
- **O servidor de teste é o do desafio, não uma réplica**: ele valida o que o
  desafio valida (nada). A validação é do cliente
  ([`VALIDACAO.md`](VALIDACAO.md)) e é testada **no cliente**.

### O que um servidor de verdade capturaria — e aqui falta

Rodar a suíte contra o servidor de **produção** (o real, com validação, ids e
autenticação) é a prática ideal. Este projeto tem **um** servidor (o
`json-server`). **Limite reconhecido:** "passa no `json-server`, falha no
servidor de verdade" é o bug que isso capturaria e que aqui **não** é
capturado — em particular a **validação do servidor** e o **formato dos ids** que
um servidor de produção devolveria. Isso vai na tabela de riscos do PR.

### Os testes de integração também verificam as suposições dos documentos

Alguns pontos de [`ERROS.md`](ERROS.md) e de outros documentos estão marcados
"verificado em execução" ou "confirmar ao implementar". Eles viram teste
(seção 14):

- o `json-server` **recusa** `POST` em `/scenes/:id` (o que sustenta o verbo);
- o Error Boundary **não** captura erro de event handler, e o erro chega ao
  `window` (o que sustenta a última rede);
- mudar `process.env.TZ` em execução **muda** o fuso do teste (o que sustenta os
  testes multi-fuso).

**Por quê:** a abstração só é verdadeira se o comportamento é verificado onde ele
acontece. Servidor simulado esconde o único tipo de defeito que o adaptador pode
ter — divergência entre o que o modelo diz e o que o servidor faz.

---

## 5. Nomenclatura de Testes

O nome do teste é a especificação legível do comportamento. O arquivo de teste
espelha o de produção (`canMove.test.ts`), o `describe` leva **o nome da peça
testada**, e cada `it` segue o padrão:

```text
deve <resultado> quando <condição>
deve <resultado> se <estado prévio>
```

`quando` introduz o evento que dispara o comportamento; `se` introduz o estado
prévio que o condiciona. Em português, em frase corrida; acento é permitido (é
texto, e não identificador).

```ts
// CORRETO — nome comunica cenário, condição e resultado
describe('canMove', () => {
  it('deve aceitar a mudança quando a etapa de destino é a imediatamente seguinte', () => { /* … */ });
  it('deve recusar a mudança quando a etapa de destino é anterior', () => { /* … */ });
  it('deve recusar a mudança se a cena já está na última etapa', () => { /* … */ });
});

// ERRADO — não comunica condição nem resultado
it('test1', () => { /* … */ });
it('funciona', () => { /* … */ });
```

**Regras:**

- **Um `it`, um comportamento.** Várias entradas do mesmo comportamento são
  variações num `it.each`, não um laço de cenários dentro do teste
  ([seção 11](#11-um-ato-por-teste--preparar-agir-verificar)).
- **O `describe` nomeia a peça testada**, e a árvore de pastas espelha a de
  produção. Teste de contrato leva `.contract.test.ts`; de jornada, o nome do
  fluxo (`moveAndReload.test.tsx`).
- **Sem `it.only` e sem `it.skip` no repositório.** Um teste focado faz o resto da
  suíte **não rodar** em silêncio; um teste pulado é um teste que ninguém
  mantém. Um teste de arquitetura (`noFocusedTests`) percorre `tests/` e acusa
  `.only` e `.skip` em `it`, `test` e `describe`. Verificado: a detecção por
  árvore sintática acusa `it.only` e `describe.skip`. Teste que não pode rodar
  agora é **removido** (o histórico o guarda) ou corrigido — `it.todo` é o único
  marcador permitido, e só com identificador rastreável
  ([`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#comentários-inline)).
- **Sem segundo texto descritivo** repetindo o nome: o nome do `it` já é a
  especificação.

**Por quê:** teste mal nomeado só comunica alguma coisa quando falha — e, na
falha, o nome é o que diz *o que era esperado*. Se isso exige abrir o corpo, ele
deixou de ser documentação executável.

---

## 6. Nunca Teste Detalhes de Implementação

Teste comportamento observável, não função interna ou estado do componente. Se
uma função interna precisa de teste direto, ela provavelmente deveria ser uma
peça própria — e, neste projeto, **toda** função é uma peça com arquivo e teste
([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#1-um-export-por-arquivo)).

**Em componentes, a consulta é pelo que a pessoa percebe:**

```tsx
// CORRETO — papel, rótulo e texto; sobrevive a qualquer refatoração
await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
expect(await screen.findByRole('alert')).toHaveTextContent('Informe um título de até 80 caracteres, sem caracteres de controle.');

// ERRADO — classe de estilo, estrutura do DOM, estado interno
expect(container.querySelector('.text-red-500')).toBeTruthy();
expect(component.state.isSaving).toBe(true);
```

**Sinais de que o teste pegou o detalhe errado:**

- **Refatoração quebra o teste sem mudar comportamento** — renomear classe de
  estilo, extrair componente, trocar `useState` por reducer.
- **O teste consulta por classe CSS, por posição no DOM ou por `data-testid`** onde
  existe um papel ou rótulo (o `data-testid` é último recurso e precisa de
  justificativa).
- **O teste inspeciona o estado de um hook** em vez do que a tela mostra.
- **O teste importa um arquivo de `infrastructure`** para conferir como o dado
  foi enviado, em vez de reler pelo **servidor** ou pela **porta** e conferir o
  que o domínio enxerga.
- **O mock é de uma função interna da própria camada** (`vi.mock`, `vi.spyOn`
  sobre código do projeto).

**Por quê:** teste acoplado a detalhe transforma refatoração — que devia ser
barata — em revisão cara. E o efeito pior é indireto: time que sabe que
refatorar quebra teste para de refatorar.

---

## 7. Fixtures de Dados

Dados de teste são **construídos explicitamente no teste**, programaticamente —
nunca carregados de arquivos externos, nunca de dump de uma API real.

```ts
// CORRETO — a fábrica tem valores válidos por padrão; o teste declara só a diferença
const scene = aScene({ step: 2, createdAt: recordedStamp(anInstant('2026-01-02T03:04:05.006Z')) });

// ERRADO — fixture misteriosa vinda de fora
const scene = JSON.parse(readFileSync('cena-valida.json', 'utf8'));   // de onde veio? o que contém?
```

**Regras:**

- **Fábricas em `tests/factories/`** (`aScene`, `aBoard`, `aDate`, `aSceneId`),
  recebendo **só o que difere** (`aScene({ step: 2 })`): o teste declara a
  diferença, o resto vem preenchido com valores válidos.
- **Valor de tipo de marca é criado por função de criação**, e **não** por
  `makeBrand` ou `as`. Como a função devolve `Result`, a fábrica o desembrulha
  (`aDate('2099-01-01')`) e **falha o teste com mensagem clara** se o dado do
  teste for inválido — e o `makeBrandUsage`
  ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#a-regra-é-verificável-não-de-boa-vontade))
  recusa o atalho.
- **Datas de teste são fixas e explícitas.** Nunca "hoje + 1 dia" calculado com
  `Date` no teste; o "hoje" é o do `clockFake`. As datas do cenário (`2099-…` para
  o futuro, `2000-…` para o passado) não dependem de quando a suíte roda.
- **Ids únicos por teste onde há servidor**: cada teste de integração tem a
  **própria cópia** dos dados (seção 4), então dois testes nunca colidem; com
  fakes em memória, que não compartilham nada, o id padrão é fixo.
- **Volume grande é gerado no teste** (`aBoardWith(100)` para o teste de
  renderizações); os 100 registros do desafio não são copiados para a suíte.
- **Aleatoriedade é semeada**; dado aleatório sem semente é falha não
  reproduzível.
- **Nada de dado real**: nomes, títulos e locais de teste são fabricados. Os
  dados do desafio são fictícios, e mesmo assim não são fixture — são dado de
  execução ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#onde-vivem-fakes-e-fábricas-de-teste)).

**Por quê:** fixture opaca é dependência invisível: quando o arquivo muda, o teste
muda de comportamento sem ninguém editar o teste. Fixture declarada no teste é o
cenário gravado junto do que ele promete verificar.

---

## 8. Cobertura Mínima

A meta é **100% de cobertura de tudo o que é testável**, e é um **gate**: o `vitest`
falha abaixo de 100% em linhas, ramos, funções e instruções. Isso só é alcançável
porque cada peça é um arquivo com uma razão de mudar e é pública — nada fica
escondido atrás de função privada, então tudo é alcançável por teste. O que **não**
é testável fica numa **lista de exceções** (`coverage.exclude`), cada item com a
justificativa concreta ao lado; "é difícil" não é justificativa. E **toda alteração
de código de produção é acompanhada por teste que cobre o comportamento alterado**,
priorizando a superfície de risco da
[seção 2](#2-prioridade-de-cobertura).

**A lista de exceções hoje** (`coverage.exclude` em `vite.config.ts`) tem um item:
`src/main.tsx`, que só liga `mountApp` ao documento e carrega o CSS; a montagem em
si é testada em `mountApp`. A cobertura mede só o `src/`: o código original, que
os testes de `tests/legacy/` exercitam, vive fora dele.

**A porcentagem não substitui o resto desta seção:** a linha executada não prova que
o teste verifica algo. Os critérios abaixo dizem o que "coberto" quer dizer; o 100%
é o piso, e não a prova.

**O que "coberto" quer dizer aqui:**

- **O teste falharia sem a mudança** — comportamento verificado, não linha
  executada.
- **Erro novo tem teste que o provoca** — toda variante nova de erro de domínio é
  contrato ([`ERROS.md`](ERROS.md)); teste que nunca força aquela falha não cobre
  o tratamento. (O `errorCodes` cobre o *formato*; o *comportamento* é de um teste
  do caso de uso ou do componente.)
- **Toda peça de `src/` tem seu arquivo de teste.** Como cada função é um
  arquivo, o espelhamento é checável: um teste de arquitetura (`testsMirrorSource`)
  lista as peças de `src/` sem teste correspondente. A lista é a **pendência
  declarada**, e não uma falha silenciosa.
- **Remover teste é decisão consciente** — acontece no mesmo PR da remoção do
  comportamento, com justificativa no commit.

**Onde a regra é aplicada:** o gate de merge roda `pnpm test` (que mede a
cobertura), `pnpm lint` e `pnpm build` ([`CICD.md`](CICD.md#2-gate-de-merge)); o
relatório vem do `@vitest/coverage-v8`, dependência registrada em
[`DECISOES.md`](../fundamentos/DECISOES.md). Além do número, a cobertura se
verifica pela tabela da seção 14 e pela revisão.

**Por quê:** num projeto em que cada peça é pequena, pública e isolada, 100% é
alcançável — e o que fica de fora é uma decisão escrita, não um esquecimento. A
regra "mudança com teste" garante que o comportamento novo nasce verificado, e o piso
impede que ele envelheça sem teste.

---

## 9. Execução Local

Todos os testes rodam localmente **sem dependência de rede externa, serviços de
nuvem ou credenciais reais** — após a restauração de dependências, a suíte é
autocontida.

```bash
pnpm test                       # toda a suíte, com o gate de cobertura
pnpm test:legacy                # só a comparação com o código original
pnpm test --sequence.shuffle    # ordem embaralhada: deve passar também
```

**A comparação com o código original.** O código do projeto original não está na
árvore. Os testes de `tests/legacy/` o exercitam mesmo assim: antes de cada
execução, o `globalSetup` (`scripts/legacy/extractLegacy.mjs`) extrai do histórico
do git, com `git archive`, o commit fixado em `scripts/legacy/legacySource.mjs`
para uma pasta de cache sob `node_modules/.cache/`, e a apaga ao terminar. A
extração só repara um ponto: o `;` solto no JSX do `Button` original, que o
compilador atual recusa. O CI faz o *checkout* com o histórico inteiro, porque o
commit é antigo; num clone raso, `git fetch --unshallow`.

- **`tests/legacy/baseline/`** registra o comportamento original, defeitos
  incluídos, e passa contra a cópia extraída.
- **`tests/legacy/parity/`** é a mesma bateria contra as duas implementações. Cada
  caso (`contractCases.ts`) só fala com uma interface (`Target`), que tem uma ponta
  para o código original e outra para o novo, e que abre a página inteira de cada
  lado com um servidor de mentira (`newServer.ts` para o formato novo). Onde o
  original ainda tem o defeito, o caso é uma falha esperada (`it.fails`), e passa
  só enquanto o original continuar falhando; o código novo precisa passar em todos.
  Hoje são os casos B1, B2, B5, D1, D3, D10 e D16, e um controle (as cinco
  colunas e as cenas), que passa nos dois.
- **`tests/legacy/known-defects/`** guarda o defeito do original que não tem par no
  código novo: a data de gravação (B4), que o novo não tem como campo.
- Como o código original só existe durante a execução, as análises estáticas não
  resolvem os imports (`@legacy/`) e por isso `tests/legacy/` está em
  `.legacyignore`; o Vitest o executa.

**Regras:**

- **Requer a versão de Node que o Vite do projeto exige** (registrada em
  [`BUILD.md`](BUILD.md)). A suíte não depende do sistema operacional.
- **O mesmo comando no local e em qualquer pipeline futuro** — não existe "modo
  CI".
- **Credencial real jamais em teste.** Não há credencial: a API do desafio é
  aberta e local.
- **Sem passo manual para a suíte subir**: o servidor de integração é iniciado
  **pelo próprio teste**, em processo, em porta aleatória. Não é preciso rodar
  `json-server` à parte nem ter ele instalado globalmente.
- **Sem porta fixa.** Nunca a 3000 (a aplicação) nem a 3001 (a API de desenvolvimento).
- **A suíte roda também em ordem embaralhada.** Verificado: a suíte atual passa
  com sementes diferentes. Um teste que só passa na ordem do arquivo é um teste
  que depende de outro ([seção 13](#13-determinismo--nada-de-flaky)).
- **A suíte inteira roda antes do push.** Se demorar demais, o gargalo é da
  suíte — e o principal culpado é subir mais servidores do que um por arquivo.

**Por quê:** teste que só roda em ambiente especializado é teste que não roda.
Autocontenção é a condição de o gate local ser útil.

---

## 10. As Regras do README Como Oráculo

Comparar o comportamento novo com uma implementação de referência seria o ideal,
mas aqui o código inicial **não é oráculo confiável** — ele é o objeto da
revisão e está cheio de defeitos. O oráculo são as **regras escritas no README
do desafio**.

| Regra do README | Teste (contrato) |
|---|---|
| Mover cena só para a **etapa imediatamente seguinte**; não voltar nem pular | `canMove` (matriz de todas as combinações), `placeScene`, `createMoveScene` e o reducer do quadro |
| O campo de status do modal mostra **apenas o próximo status válido** | `SceneDetailModal`: as opções são só a etapa atual e a seguinte; na última etapa, nenhuma seguinte |
| A coluna **não pisca** ao arrastar sobre a coluna de origem | `BoardColumn` não tem estado próprio: a mesma entrada produz sempre a mesma saída; a regra é `canMove` (ver o limite visual na seção 3) |
| **Não aceitar data de gravação no passado** | não há data de gravação a escolher: o `recordDate` saiu, e `createdAt` e `updatedAt` são do sistema; `placeScene`, `createMoveScene` e o modal provam que nenhum carimbo vem do formulário (ver a decisão abaixo) |
| Falha de API: **mensagem clara e nenhuma atualização como se persistida** | `SceneDetailModal` e `createUpdateScene`: com 404, aparece o `alert`, o modal continua aberto e o quadro não muda |
| Performance com **listas grandes** | `boardRenders`: mover uma cena não renderiza de novo as outras |
| **Criar cena** no quadro | `createCreateScene` e o formulário: nasce na primeira etapa, persiste, e a falha não a deixa na tela |
| **Reordenar** dentro da coluna | `gapAtSlot`, `placeInSlot`, `createMoveScene` e a jornada: a ordem persiste ao recarregar |

**Duas famílias de teste registram o desafio** (ver
[`01-baseline-pontos-de-falha.md`](../../01-baseline-pontos-de-falha.md) e
[`02-testes-baseline-e-contrato.md`](../../02-testes-baseline-e-contrato.md)):

- **Baseline (caracterização):** fixam o comportamento do código **inicial**,
  bugs inclusos. **Passam** no código inicial. Quando um bug é corrigido, o teste
  baseline correspondente passa a falhar **de propósito** e é removido ou
  invertido, com o motivo no commit.
- **Contrato:** o comportamento **correto** segundo o README. **Falham** no código
  inicial e passam no resultado final. O contrato é a suíte permanente; o
  baseline é o registro da evolução.

**Regras:**

- **Compara-se comportamento, não código.** A regra do README é a especificação;
  o código inicial, quando coincide com ela, não é consultado.
- **Ambiguidade vira decisão registrada, e o teste cobre a decisão.** Onde o
  README é omisso, a escolha fica documentada e testada, em vez de deduzida do
  código antigo. Exemplos:
  - **Data de gravação:** o código inicial a deixava editável, e todas as 100
    cenas de partida estão no passado. A decisão é que não há data de gravação a
    escolher: o campo era a marcação da criação aberta à edição, e saiu
    ([`VALIDACAO.md`](VALIDACAO.md#8-validação-de-estado-no-caso-de-uso)). Os
    testes fixam o que o substitui: `createdAt` e `updatedAt` vêm da
    `InstantSource`, o `moveScene` carimba a atualização e deixa o `createdAt`, e
    nenhum comando carrega um carimbo.
  - **Onde nasce a cena criada:** na primeira etapa, ao fim da coluna.
- **Onde o código inicial contradiz o README**, vale o README: o `POST` no
  modal, que o servidor recusa, é o defeito; a regra é "a tela não mostra como
  salvo o que não foi".
- **A medição do código inicial** (renderizações com 100 cenas) é outra coisa: é
  linha de base de **desempenho**, capturada **antes** de refatorar
  ([`PERFORMANCE.md`](PERFORMANCE.md)), não teste de comportamento.

**Por quê:** o oráculo existe para não reescrever o mesmo bug. Aqui a fonte
confiável da regra é o texto do README; o contrato do projeto é o que ele
decide, documenta e testa.

---

## 11. Um Ato por Teste — Preparar, Agir, Verificar

Todo teste segue **Preparar → Agir → Verificar** (*Arrange-Act-Assert*), com as
fases marcadas por comentário em português.

```tsx
// tests/presentation/scene/detail/SceneDetailModal.test.tsx
it('deve manter o modal aberto e mostrar o erro quando o servidor recusa a gravação', async () => {
  // Preparar
  const gateway = sceneGatewayFake({ save: failure(sceneNotFoundError(aSceneId('2'))) });
  const onUpdated = vi.fn();
  renderWithUseCases(<SceneDetailModal scene={aScene({ id: aSceneId('2') })} onUpdated={onUpdated} />, gateway);

  // Agir
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));

  // Verificar — o que a pessoa vê, e o que NÃO aconteceu
  expect(await screen.findByRole('alert')).toBeInTheDocument();
  expect(screen.getByRole('dialog')).toBeInTheDocument();
  expect(onUpdated).not.toHaveBeenCalled();
});
```

**Regras:**

- **Um ato por teste.** O "Agir" executa **uma** operação (uma interação, uma
  chamada); teste com dois atos verifica dois comportamentos e falha sem dizer
  qual quebrou — divida.
- **Preparar não realiza a ação.** Montar estado é montar estado.
- **Verificar o que o ato produziu** — e **o que ele não deveria ter produzido**,
  quando isso é o comportamento (o `onUpdated` **não** é chamado quando a
  gravação falha: é a regra do README, e merece verificação própria).
- **Variações do mesmo comportamento são parâmetros**, não laço:

  ```ts
  // tests/domain/step/canMove.test.ts — a matriz inteira, uma linha por caso
  it.each([
    [1, 2, true], [2, 3, true], [3, 4, true], [4, 5, true],
    [1, 3, false], [1, 5, false], [3, 1, false], [5, 4, false], [3, 3, false], [5, 5, false],
  ])('deve responder %i → %i com %s', (from, to, expected) => {
    expect(canMove(from as StepId, to as StepId)).toBe(expected);
  });
  ```

  *(O `as StepId` é permitido **só** nos testes, onde a tabela de casos usa
  `number`; em `src/` a asserção é proibida.)*

- **Sem lógica no teste.** Teste sem `if`, ternário ou laço: o teste que precisa
  decidir alguma coisa precisa de teste.
- **Espera-se pelo resultado, não por tempo**: `findBy…` e `waitFor`, nunca um
  `setTimeout` com número escolhido.

**Por quê:** a estrutura é o que torna a falha diagnosticável — quando a suíte
falha, o leitor lê três blocos e sabe onde preparar, o que executou e o que era
esperado.

---

## 12. Fake, Mock ou Servidor Real — Qual Substituto em Qual Fronteira

Substituir dependência é decisão por **fronteira**, não por gosto:

| Fronteira | Substituto | Onde vive |
|---|---|---|
| Porta de domínio (`SceneGateway`, `ProductionGateway`, `IdSource`, `Clock`, `LogRecorder`) | **Fake** em memória | `tests/fakes/` |
| Servidor HTTP (a API) | **`json-server` real**, em processo | [seção 4](#4-o-servidor-real-em-testes-de-integração) |
| Relógio | **`clockFake`**, com instante e "hoje" fixos | `tests/fakes/clockFake.ts` |
| Temporizadores | `vi.useFakeTimers()` | no próprio teste |
| Eventos do navegador (`window`, DOM) | o `jsdom` real | — |
| Biblioteca de arrastar | o `dnd-kit` real; a geometria que ele precisa **não existe no `jsdom`**, então a regra é testada nas funções do domínio | seção 3 |
| Callback recebido por uma peça (`onOpen`, `onUpdated`) | **`vi.fn()` só como registro** de chamadas | no próprio teste |
| Detalhe interno da própria camada | **Nada** — não substitui e não testa | [seção 6](#6-nunca-teste-detalhes-de-implementação) |

**Regras:**

- **Fake ≠ mock.** Fake substitui **a porta inteira**: uma estrutura em memória
  que **obedece o contrato** da porta (inclusive devolver `failure` quando não
  encontra). Mock interno de função é teste de detalhe.
- **`vi.mock`, `vi.spyOn` e `vi.stubGlobal` sobre código do projeto ou sobre
  `fetch` são proibidos.** Trocar um módulo por um simulado é a mesma coisa que
  um mock de detalhe, com outro nome. A **única** exceção é o `vi.fn()` usado
  **como registro** de um callback que o teste passa à peça sob teste: aí ele é a
  própria fronteira de saída da peça, e não uma substituição de módulo. *(Os testes
  de baseline do código inicial usam `vi.stubGlobal('fetch')`; eles descrevem o
  código inicial e saem com ele.)*
- **Nenhum fake entra em `src/`** — se só existe para teste, vive em `tests/`, e
  a raiz de composição de produção jamais o injeta.
- **O relógio nunca é o real em teste.** O caso de uso recebe o `Clock`; em
  produção a composição injeta `systemClock`, no teste `clockFake`.
- **Testar o adaptador é testar com a fronteira real de baixo** (o servidor): o
  fake serve para isolar quem **consome** a porta, não para simular quem a
  **implementa**.
- **Um fake é verificado contra o contrato real, por uma suíte compartilhada.**
  Existe **uma** suíte de contrato da porta (`sceneGatewayContract`) que roda
  **duas vezes** — contra `sceneGatewayFake` e contra `httpSceneGateway` (com o
  servidor real) — e exige o mesmo comportamento nos casos que importam
  (ausência → `failure(SceneNotFound)`, gravação confirmada devolve a cena). Um
  fake que diverge do adaptador faz o teste unitário passar sobre uma mentira, e
  a suíte compartilhada é o que o impede.

```ts
// tests/domain/ports/sceneGatewayContract.ts — a mesma suíte, contra as duas implementações
export const sceneGatewayContract = (name: string, makeGateway: () => Promise<SceneGateway>): void => {
  describe(`SceneGateway (${name})`, () => {
    it('deve devolver SceneNotFound quando a cena não existe', async () => { /* … */ });
    it('deve devolver a cena confirmada quando a gravação é aceita', async () => { /* … */ });
  });
};
```

**Por quê:** a pergunta "posso simular isto?" está invertida: a pergunta é "o que
esta fronteira precisa prover neste teste?". Cada substituto errado falha de um
jeito específico — `fetch` simulado onde devia ter servidor esconde o verbo
errado; mock de detalhe prende o teste à estrutura; relógio real põe a suíte à
mercê do horário.

---

## 13. Determinismo — Nada de Flaky

Um teste determinístico dá o **mesmo resultado em toda execução**, na mesma ou em
outra máquina, em qualquer ordem e em qualquer fuso. Teste que falha às vezes é
defeito do teste — **corrigido ou removido deliberadamente**, nunca "reexecutado
até passar".

| Fonte | Exemplo | Antídoto |
|---|---|---|
| Relógio real | `new Date()` no caso de uso | `instantSourceFake` injetado |
| **Fuso horário** | um dia que muda às 21:00 em São Paulo | testes que leem a hora local rodam em `UTC` **e** em fuso atrás do UTC ([`VALORES.md`](../codigo/VALORES.md#67-testes-que-fixam-esta-seção)) |
| Estado compartilhado entre testes | dois testes alterando a mesma cena do servidor | cópia dos dados reiniciada por teste |
| Ordem de execução | só passa na ordem do arquivo | a suíte também roda com `--sequence.shuffle` |
| Rede e serviços externos | — | não há; o servidor é em processo |
| **Temporização** | `setTimeout(…, 500)` "para dar tempo" | **espera pelo resultado** e **promessas controladas** (abaixo) |
| Aviso de `act` do React | atualização de estado fora de `act` | `findBy…`/`waitFor`; o aviso **falha** o teste (abaixo) |

### O teste assíncrono é o caso difícil

Uma resposta lenta que chega **depois** de uma mais nova é o defeito que só
aparece na rede. O teste continua determinístico porque **controla a ordem de
resolução à mão**, em vez de depender de tempo — e **verifica uma invariante, não
um entrelaçamento**:

```tsx
// tests/application/scene/loadScenes/useScenes.race.test.tsx
it('deve mostrar a resposta mais recente quando a mais antiga chega depois', async () => {
  // Preparar — duas buscas; cada resposta é uma promessa que o teste resolve quando quiser
  const first = deferred<Result<readonly Scene[], DomainError>>();
  const second = deferred<Result<readonly Scene[], DomainError>>();
  const gateway = sceneGatewayFake({ fetchAll: [first.promise, second.promise] });
  renderWithUseCases(<ScenesBoardProbe />, gateway);

  // Agir — a segunda busca começa, termina primeiro; a primeira termina depois
  await userEvent.click(screen.getByRole('button', { name: 'Recarregar' }));
  second.resolve(success([aScene({ title: 'nova' })]));
  first.resolve(success([aScene({ title: 'antiga' })]));

  // Verificar — a invariante: o que vale é a resposta mais recente, qualquer que seja a ordem de chegada
  expect(await screen.findByText('nova')).toBeInTheDocument();
  expect(screen.queryByText('antiga')).not.toBeInTheDocument();
});
```

```ts
// tests/fakes/deferred.ts — uma promessa cuja resolução o teste controla
export const deferred = <T>(): Deferred<T> => { /* promessa + resolve + reject */ };
```

**Regras específicas:**

- **A ordem de resolução é do teste**, nunca do relógio. Isso faz a corrida
  acontecer **sempre**, e não "às vezes"; sem a ordem forçada, o teste passa sem
  testar nada.
- **Nenhum `setTimeout` de número escolhido.** Esperar tempo fixo é a receita do
  flaky. Espera-se por um resultado visível (`findBy…`, `waitFor`).
- **Temporizadores do produto** (`setTimeout`, `setInterval`) são controlados
  com `vi.useFakeTimers()`, e o relógio falso é restaurado no fim do teste.
- **O resultado conferido é a invariante** ("o que vale é a mais recente"),
  jamais "a segunda terminou antes da primeira".
- **Dados próprios**: cada teste tem a sua cópia dos dados do servidor.
- **Se a proteção for removida, este teste tem que falhar.** Teste de corrida que
  passa também **sem** o descarte da resposta antiga é decorativo — verificar
  isso (desligar a proteção localmente e ver o vermelho) faz parte de
  escrevê-lo.
- **Aviso do React é falha.** Um `console.error` inesperado (o aviso de `act`, uma
  chave repetida, uma atualização depois do desmonte) **derruba o teste**: o
  *setup* o registra e falha o teste que o provocou. Um aviso que "só aparece no
  console" esconde um defeito real.

**Regras gerais:**

- **Aleatoriedade é semeada.**
- **Ordem de execução é irrelevante** — a suíte não tem ordem canônica.
- **Flaky detectado é corrigido no PR que o revelou.**

**Por quê:** a confiança na suíte é binária. Quando falha intermitente vira
normal, todo vermelho recebe o benefício da dúvida — e é o teste sério que pega
regressão real que passa a ser descartado como "flaky".

---

## 14. Testes Exigidos Pelos Outros Documentos

Os documentos desta padronização **prometem** testes. Esta tabela os reúne num
só lugar, para que nenhum fique esquecido. **Cada linha é obrigatória**; quem
muda o que a coluna "Documento" descreve atualiza o teste no mesmo PR.

| Teste | Documento de origem | O que garante | Tipo |
|---|---|---|---|
| `dependencyRule` | [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#a-regra-é-verificável-não-de-boa-vontade) | cada camada só importa o que a tabela permite; pacote proibido por camada | Arquitetura |
| `oneExportPerFile` | `ESTRUTURA.md` | um export por arquivo, com o nome do arquivo; sem `default`; sem declaração solta | Arquitetura |
| `noBarrels` | `ESTRUTURA.md` | nenhum `index.*` e nenhum re-export | Arquitetura |
| `absoluteImports` | `ESTRUTURA.md` | sem `../` para fora da pasta | Arquitetura |
| `sideEffectsOnlyInInfrastructure` | `ESTRUTURA.md` | `console`, `Date`, `fetch`, `localStorage` e `import.meta.env` só onde autorizado | Arquitetura |
| `makeBrandUsage` | `ESTRUTURA.md`, [`VALORES.md`](../codigo/VALORES.md#2-unidades-do-domínio) | `makeBrand` só nas funções de criação do próprio tipo | Arquitetura |
| `testsMirrorSource` | `ESTRUTURA.md` | toda peça de `src/` tem arquivo de teste; a lista de pendências é explícita | Arquitetura |
| `exportsAreDocumented` | [`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#ferramentas--imposição-por-teste) | todo export e toda propriedade de tipo exportado tem TSDoc; toda pasta tem `README.md` | Arquitetura |
| `errorCodes` | [`ERROS.md`](ERROS.md#8-código-de-erro-legível-e-verificado-por-teste) | todo erro tem `code` literal único e no formato `SFL-…` | Arquitetura |
| `tryCatchOnlyInInfrastructure` | `ERROS.md` §3 | nenhum `try/catch` fora de `infrastructure`; nenhum `throw` em `domain`/`application` | Arquitetura |
| `inputsAreValidated` | [`VALIDACAO.md`](VALIDACAO.md#4-ponto-único-na-interface) | todo campo de texto tem `maxLength` | Arquitetura |
| `noAssertedJson` | `VALIDACAO.md` | nenhuma resposta nem `JSON.parse` é afirmado com `as` | Arquitetura |
| `noFocusedTests` | `TESTES.md` §5 | nenhum `.only` nem `.skip` em `it`/`test`/`describe` | Arquitetura |
| `matchKind` — exaustividade | [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md#3-tabela-por-kind-despacho-exaustivo-sobre-união-discriminada) | esquecer uma variante **não compila** (`@ts-expect-error`); o despacho acerta a variante | Tipo + Unitário |
| `makeBrand` — tipos distintos | `VALORES.md` §2 | `SceneId` não é `ProductionId`, e `string` crua não é `SceneId` (`@ts-expect-error`) | Tipo |
| fábrica de erro — código literal | `ERROS.md` §8 | uma fábrica com código diferente do tipo **não compila** | Tipo |
| `fromAbsence`, `requireThat` | `CONDICIONAIS.md` §7 e §5 | os dois únicos guards do projeto fazem o que dizem | Unitário |
| `canMove` (a lista de etapas da produção) | README, B1 | só a etapa imediatamente seguinte na lista é aceita, também com ids que não são 1 a 5 nem crescentes | Unitário |
| `parseInstant` | `VALORES.md` §6 | recusa `2025-06-05T23:23:13Z` e `2025-02-30T…`; aceita `2024-02-29T…` | Unitário |
| `placeScene` | `VALORES.md` §6.5 | carimba o `updatedAt` com o instante dado e deixa o `createdAt` como estava | Unitário |
| `systemInstantSource` | `VALORES.md` §6.4 | devolve o relógio em UTC, com milissegundos e `Z`, a cada chamada | Unitário |
| `readNewScene`, `readSceneChanges`, `bothValid` | `VALIDACAO.md` §4 e §6 | todos os erros de uma vez, na ordem dos campos, sem o valor digitado | Unitário |
| `sceneFromJson` | `VALIDACAO.md` §2 e §9 | recusa `step: "banana"` e `step: 99`; ignora campo desconhecido; recusa campo obrigatório ausente | Unitário |
| `httpClient` nunca lança | `ERROS.md` §3 | rede indisponível, 404, 409, 5xx e corpo inválido viram `failure` | Integração |
| `httpSceneSaver` — verbo certo | `ERROS.md` §3, seção 4 | grava com `PATCH`; o servidor real confirma | Integração |
| `sceneGatewayContract` (fake **e** real) | `TESTES.md` §12 | o fake e o adaptador se comportam igual | Contrato |
| `captureGlobalErrors` | `ERROS.md` §3 | erro de `window` e promessa rejeitada viram evento crítico | Integração |
| `AppErrorBoundary` | `ERROS.md` §3 | erro de renderização mostra a recuperação; erro de event handler **não** a aciona e chega ao `window` | Componente |
| Modal: só a próxima etapa | README, B2 | a lista de etapas oferece a atual e a seguinte | Componente |
| Modal: sem data de gravação | README, B4 | o modal não tem campo de data, e salvar não envia nenhum carimbo escolhido | Componente |
| Modal: falha da API | README, B5 | com 404, mostra o `alert`, mantém o modal aberto e **não** atualiza o quadro | Componente |
| `BoardColumn` sem estado | README, B3 | a mesma entrada produz a mesma saída | Componente |
| `useScenes` — corrida | `TESTES.md` §13 | a resposta mais recente vale, qualquer que seja a ordem de chegada | Assíncrono |
| `moveAndReload` | README, D2 | mover uma cena e recarregar: a cena continua na etapa nova | Jornada |
| `boardRenders` | README, performance | mover uma cena não renderiza de novo as outras (`React.Profiler`) | Desempenho |
| `noModuleLevelMutableState` | [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#7-sem-estado-global-mutável) | nenhum `let`, `var`, `new Map` nem `new Set` em escopo de módulo | Arquitetura |
| `latestOnly` | `ASSINCRONIA.md` §3 | a resposta mais recente vale; **sem** a proteção a antiga vence (verificado) | Assíncrono |
| `serialByKey` | `ASSINCRONIA.md` §4 | mesma cena em ordem; cenas diferentes em paralelo | Assíncrono |
| Reducer do quadro: confirmado + pendentes | `ASSINCRONIA.md` §5 | a falha de uma operação remove só ela e as seguintes da mesma cena | Unitário |
| Hook de carga em `StrictMode` e ao desmontar | `ASSINCRONIA.md` §3 | a primeira execução do efeito é abortada; desmontar não atualiza o estado | Componente |
| Escrita abortada ou com prazo estourado | `ASSINCRONIA.md` §6 | desfecho desconhecido: recarrega, não repete, sem erro de sistema | Integração |
| `formatLogLine`, `maskField`, `maskSecretPatterns`, `singleLine` | [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md#10-testes-que-fixam-esta-página) §1 e §4 | linha com `actionId`; máscara por nome (sem diferenciar maiúsculas); padrão sem ReDoS; linha única | Unitário |
| `memoryBufferSink`, `exportDiagnostics` | `OBSERVABILIDADE.md` §7 e §9 | só as últimas N linhas; o arquivo não contém segredo | Unitário |
| `sinkLogRecorder`, `captureGlobalErrors`, `AppErrorBoundary` | `OBSERVABILIDADE.md` §1 e §8 | sessão, instante e máscara; erros globais viram evento `critical` | Integração / Componente |
| Correlação até o servidor | `OBSERVABILIDADE.md` §2 | o `ActionId` aparece em todos os eventos do gesto e chega como `X-Request-Id` (ambiente `node`, servidor real) | Integração |
| `buildLogSinks('production')` e `logEventsAreDocumented` | `OBSERVABILIDADE.md` §8 e §9 | sem `debug` em produção; todo evento emitido está na tabela | Unitário / Arquitetura |
| `axe` por tela e estado, `lang`, rótulos, teclado, foco | [`INTERFACE.md`](../codigo/INTERFACE.md#13-testes-de-interface) | zero violações automáticas; Enter e Espaço abrem o cartão; o foco volta | Componente |
| Contraste dos tokens e `noHardCodedColors` | `INTERFACE.md` §5 e §13 | todo par do tema passa o mínimo; nenhuma cor fora dos tokens | Unitário / Arquitetura |
| Suíte `baseline` | [`02-testes-baseline-e-contrato.md`](../../02-testes-baseline-e-contrato.md) | o código inicial se comporta como registrado | Caracterização |
| Suíte `contract` | `02-testes-baseline-e-contrato.md` | o comportamento corresponde ao README | Contrato |

**Documentos ainda por escrever** ([`BUILD.md`](BUILD.md), [`CICD.md`](CICD.md),
[`COMMITS.md`](../runtime/COMMITS.md)) acrescentam suas linhas **no mesmo PR que as
criam** — por exemplo, o orçamento de pacote e a auditoria de dependências.

> **Esta tabela é um inventário, não uma lista de desejos.** Linha sem teste
> correspondente é pendência declarada no PR; linha cujo teste foi removido é
> decisão que exige justificativa.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Teste que passa independente do comportamento (assert fraco) | Verificação que falharia se a regra mudasse (seção 1) |
| Meta de porcentagem de linha | Régua: mudança de comportamento vem com teste (seção 8) |
| Jornada testando regra de domínio | Unitário para a regra; jornada para o fluxo (seção 3) |
| `fetch` simulado em teste de adaptador | servidor real em processo (seção 4) |
| `vi.mock`/`vi.spyOn`/`vi.stubGlobal` sobre o projeto ou sobre `fetch` | fake de porta; servidor real (seção 12) |
| Escrever em `data/api.json` durante o teste | cópia em memória, reiniciada por teste (seção 4) |
| Consultar por classe CSS, posição no DOM ou estado de hook | papel, rótulo e texto (seção 6) |
| `it('test1')` / nome que não diz o resultado esperado | `deve <resultado> quando <condição>` (seção 5) |
| `it.only` / `it.skip` no repositório | remover ou corrigir; `noFocusedTests` (seção 5) |
| Fixture de arquivo, de dump de API ou de dado real | fábrica no teste (seção 7) |
| `makeBrand` ou `as` para criar valor de teste | função de criação, desembrulhada pela fábrica (seção 7) |
| "Hoje + 1 dia" calculado com `Date` no teste | data fixa e `clockFake` (seção 7) |
| Dois atos num único `it`; `if`/laço no teste | um ato; `it.each` (seção 11) |
| `setTimeout`/`sleep` para "dar tempo" | `findBy…`, `waitFor`, promessas controladas (seção 13) |
| Teste de corrida sem ordem de resolução forçada | `deferred`, com a ordem do teste (seção 13) |
| Teste de corrida que passa sem a proteção | verificar que falha quando a proteção sai (seção 13) |
| Ignorar o aviso de `act` do React | o `console.error` inesperado falha o teste (seção 13) |
| Teste de data só em `UTC` | também num fuso atrás do UTC (seção 13) |
| Teste que só passa na ordem do arquivo | `--sequence.shuffle` (seção 13) |
| Fake em `src/` | fake em `tests/` (seção 12) |
| Fake que diverge do adaptador real | suíte de contrato compartilhada (seção 12) |
| Reexecutar teste falho até passar | corrigir ou remover com justificativa (seção 13) |
| Tratar o código inicial como oráculo | regras do README + decisões registradas (seção 10) |
| Linha da tabela da seção 14 sem teste, sem declarar | pendência explícita no PR (seção 14) |

---

## Checklist

Antes de abrir um PR que escreve ou altera testes:

- [ ] O teste falharia se o comportamento que ele cobre mudasse?
- [ ] A mudança de comportamento veio com teste cobrindo-a no mesmo PR?
- [ ] O tipo de teste é o da pergunta (unitário / componente / integração / contrato / jornada / assíncrono) — não o mais cômodo?
- [ ] O teste de adaptador usa o servidor real em processo, nunca `fetch` simulado?
- [ ] O nome comunica cenário, condição e resultado (`deve … quando …`), e não há `.only` nem `.skip`?
- [ ] A consulta é por papel, rótulo ou texto — nunca por classe CSS, posição ou estado interno?
- [ ] Nenhum `vi.mock`, `vi.spyOn` ou `vi.stubGlobal` sobre o projeto ou sobre `fetch`?
- [ ] A fixture vem de fábrica no teste, e o valor de tipo de marca vem de função de criação?
- [ ] "Agir" é único; fases marcadas com comentário em português; sem `if`/laço no teste?
- [ ] O tempo vem do `clockFake`, nunca do relógio real, e o teste de data roda também num fuso atrás do UTC?
- [ ] Não há `setTimeout` de número escolhido; a espera é por resultado ou por promessa controlada?
- [ ] O teste de corrida força a ordem de resolução e falharia sem a proteção?
- [ ] Fake em `tests/`, e verificado pela suíte de contrato compartilhada com o adaptador real?
- [ ] A suíte roda com `pnpm test` (e em ordem embaralhada), sem rede e sem escrever no `api.json`?
- [ ] Erro novo de domínio tem teste do caso de uso ou do componente que o provoca, não só do formato?
- [ ] A tabela da seção 14 foi atualizada, e linha sem teste está declarada como pendência?
- [ ] Este documento descreve a prática atual da suíte (não a de quando nasceu)?

---

**[Segurança ←](SEGURANCA.md)**
