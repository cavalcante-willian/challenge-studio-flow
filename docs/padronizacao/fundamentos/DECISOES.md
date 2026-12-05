[← Índice](../../PADRONIZACAO_INDEX.md) · [← ESTRUTURA.md](ESTRUTURA.md)

# Registro de Decisões

> **Escopo**: o registro **único** das escolhas de arquitetura, de biblioteca e de
> método do projeto: o que foi escolhido, o que foi **descartado** e por quê. Cada
> documento da padronização guarda a sua tabela ("Decisões Deste Documento") junto
> da regra que a justifica; **este** documento as consolida e acrescenta o que
> atravessa vários deles — as bibliotecas e as versões.
>
> **Como ler o estado**: **Adotada** = a regra vale e o documento de origem a
> descreve. **Proposta** = a regra está escrita, mas depende de confirmação de quem
> decide o projeto antes de o código a seguir. **Fixada por verificação** = não é
> preferência: é a única opção que passou na checagem.

**Quando consultar:**

- Antes de adotar, trocar ou remover uma biblioteca
- Ao propor mudar uma regra: ler primeiro a alternativa que já foi descartada
- Ao revisar um PR que traz uma escolha arquitetural
- Para saber o que ainda **não** está decidido ([seção 6](#6-decisões-em-aberto))

---

## Como se Registra uma Decisão

Uma decisão **entra aqui** quando (a) afeta mais de um arquivo, (b) é a escolha de
uma biblioteca, de uma versão ou de uma ferramenta, ou (c) descarta uma alternativa
que alguém voltaria a propor. O comentário inline **referencia** a decisão pelo
nome, e não a reexplica ([`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#decisoesmd-vs-comentário-inline)).

**O registro tem sempre quatro campos**, e a alternativa descartada **não é
opcional** — sem ela, a decisão parece óbvia e é refeita a cada revisão:

| Campo | O que dizer |
|---|---|
| Decisão | a escolha, em uma frase |
| Alternativa descartada | o que **não** foi feito |
| Motivo | a razão, com a evidência (medida, verificação ou regra) |
| Estado | Adotada · Proposta · Fixada por verificação |

**A decisão entra no mesmo PR que a introduz.** Mudá-la é um PR novo, que **mantém**
a linha antiga marcada como **Substituída por…**, em vez de apagá-la: a razão de ter
mudado é parte do histórico.

---

## 1. Arquitetura e Código

Origem: [`ESTRUTURA.md`](ESTRUTURA.md), [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md),
[`VALORES.md`](../codigo/VALORES.md), [`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md).

| Decisão | Alternativa descartada | Motivo | Estado |
|---|---|---|---|
| Cinco camadas: `domain` → `application` → `infrastructure` / `presentation` → `composition`, em **um pacote** | monorepo com pacotes; pastas por tipo técnico (`components/`, `hooks/`) | `pnpm dev` simples; o que muda junto mora junto; separar em pacotes é o passo seguinte se crescer | Adotada |
| Direção de dependência **imposta por teste** sobre a árvore sintática | só revisão | o pacote único não impede um `import` errado | Adotada |
| **Um export por arquivo**, sem barrels e sem `export default` | vários exports por arquivo; `index.ts` | com 100 pessoas, a dependência passa a ser entre peças **prontas**, e não entre edições de um mesmo arquivo | Adotada |
| Imports absolutos pelo alias `@/` | relativos em qualquer profundidade | o teste lê a camada pelo caminho; mover arquivo não quebra vizinhos | Adotada |
| **No máximo um condicional ou laço por função**, imposto por `complexity: ['error', 2]` | limite frouxo; regra só na revisão | a regra vira mecânica; a hierarquia de 12 níveis diz o que usar no lugar do `if` | Adotada |
| `switch` proibido: **tabela por `kind`** sobre união discriminada (`matchKind`) | `switch` com `default` | a tabela é exaustiva: variante nova sem entrada **não compila** | Adotada |
| `Result<T, E>` com **uma única operação-base** (`resolve`); `try/catch` só na infraestrutura | exceções por todo o código | o erro vira dado, e o fluxo é verificável pelo tipo | Adotada |
| Regras como `Rule`, `allOf`, `anyOf`; `fromAbsence` como único *guard* de ausência | `if` encadeados | nível 5 e nível 11 da hierarquia | Adotada |
| Tipos de marca (`makeBrand` é o **único** ponto de asserção) | `string` solta para identificadores | impede misturar `SceneId` com `ProductionId` | Adotada |
| `Instant` (texto ISO-8601 em UTC) para todo momento, e a porta `InstantSource` para lê-lo; sem tipo de data civil enquanto nenhuma peça tiver uma data sem hora (o `recordDate` saiu, seção 2) | `Date` em todo lugar; um tipo `CalendarDate` sem uso | `Date` muda o dia conforme o fuso; uma peça sem consumidor é órfã. A porta `Clock` de **dois** relógios só nasce com quem use o dia de hoje | Adotada |
| Tipos explícitos em assinaturas públicas; sem `any`, sem `!` | inferência em fronteira | a fronteira é o contrato | Adotada |
| TSDoc **em português** em todo export, imposto por `exportsAreDocumented`; identificadores em **inglês** | comentário só onde "faz falta"; documentação em inglês | a equipe lê português; o teste impede a documentação envelhecer em silêncio | Adotada |
| `README.md` por camada, vivo, no mesmo PR da mudança | wiki externa | documentação longe do código defasa | Adotada |
| **Nenhuma biblioteca** para impor estas regras | `dependency-cruiser`, `madge` | o compilador do TypeScript, que já está no projeto, basta | Adotada |

---

## 2. Erros, Validação e Assincronia

Origem: [`ERROS.md`](../qualidade/ERROS.md), [`VALIDACAO.md`](../qualidade/VALIDACAO.md),
[`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md).

| Decisão | Alternativa descartada | Motivo | Estado |
|---|---|---|---|
| Erro **tipado, como dado**: `DomainErrorShape` em cinco categorias; `categoryBehavior` decide a reação por tabela | `Error` com texto; `instanceof` espalhado | a tela e o log reagem pela categoria, sem `if` | Adotada |
| Códigos `SFL-<CAT>-<ÁREA>-<SEQ>` como **tipo literal**, verificados por teste (`errorCodes`) | arquivo de registro manual | um registro manual envelhece; o teste é o registro | Adotada |
| **Duas portas** de conversão: o adaptador (erro previsível) e a última rede (`ErrorBoundary`, `error`, `unhandledrejection`) | captura genérica por todo o código | cada erro tem dono; o imprevisto nunca fica mudo | Adotada |
| O Error Boundary (`AppErrorBoundary`) é a **única classe** do projeto: mostra a tela de recuperação e registra `app.render_error` (`critical`), sem regra | um componente em função | o React só captura erro de renderização por `getDerivedStateFromError`, que não tem equivalente em função | Adotada |
| Validação **por função de leitura do tipo** (`parse*`), juntada por `readNewScene` e `readSceneChanges` (`bothValid`), e um só formato de erro de campo | `if` por componente; biblioteca de formulários; uma tabela de regras por formulário | a regra de cada campo tem um dono só, testável sem renderizar, e os erros se somam sem parar no primeiro | Adotada |
| Resposta da API lida como `unknown` e validada (`*FromJson`) | `as Scene[]` | o formato do servidor não vaza para a tela | Adotada |
| `noValidate` e mensagens do projeto | balão nativo do navegador | mensagem em português, independente do idioma do navegador | Adotada |
| **Sem data de gravação editável**: o `recordDate` do código inicial sai, e o seu lugar é dos carimbos `createdAt` e `updatedAt`, do sistema (seção 3) | manter o campo editável, recusando a data no passado só quando alterada (D6) ou sempre | o `recordDate` era a marcação de criação mal construída e deixada aberta à edição: uma data de criação que se escolhe não serve de registro histórico. Sem data a escolher, o B4 (não escolher data no passado) se cumpre por construção, e a regra D6 deixa de existir | Adotada |
| **O último pedido vence** (`latestOnly`); **uma escrita por vez por cena** (`serialByKey`) | deixar a resposta mais lenta decidir | verificado: a resposta velha sobrescreve a nova | Adotada |
| Mover e reordenar **otimistas com desfazer**; editar e criar **só após confirmar** | tudo otimista; tudo confirmado | o arrastar precisa seguir a mão; o modal tem estado "Salvando…" | **Proposta** — aguarda confirmação |
| Estado **confirmado + pendentes** no reducer | restaurar o *snapshot*; `useOptimistic` | verificado: o *snapshot* desfaz o que é independente | Adotada |
| Escrita **não é abortada** por desmonte; abortada = desfecho **desconhecido** | abortar tudo; repetir sozinho | verificado: abortar depois de o servidor processar **aplica** a mudança | Adotada |
| Sem estado de módulo mutável (`noModuleLevelMutableState`) | `let`/`Map` de módulo | estado global alcançável por `import` quebra ordem e testes | Adotada |

---

## 3. Contrato com a API e Dados

Origem: [`API.md`](../qualidade/API.md).

| Decisão | Alternativa descartada | Motivo | Estado |
|---|---|---|---|
| Editar, mover e reordenar com **`PATCH`** de valores absolutos | `PUT`; `POST /scenes/:id`; delta | verificado: `PUT` apaga o que o corpo não traz; `POST` é 404; um delta repetido altera duas vezes | Adotada |
| **Id da cena gerado pelo cliente** (UUID) | só o servidor gera | `key` estável antes da confirmação; repetição detectável | **Proposta** — aguarda confirmação |
| Decidir o erro **pelo status**, sem depender do corpo | ler `response.json()` na falha | verificado: o 400 e o 500 do servidor são HTML, e o 500 vaza caminhos | Adotada |
| Uma página **por coluna** (`step`, `_page`, `_limit`, `_sort=position,id`) | `GET /scenes` inteiro | o servidor oferece, sem biblioteca; o desempate evita pular itens | Adotada |
| `credentials: 'omit'`; `X-Request-Id` em toda requisição | herdar o padrão | a ausência de credencial é explícita; o servidor não devolve o identificador, e o cliente não depende disso | Adotada |
| **Dois carimbos de tempo** por cena, `createdAt` (a criação, gravado uma vez) e `updatedAt` (a última atualização, novo a cada alteração, inclusive mover), **controlados pelo sistema**: nenhum formulário os carrega, e nenhuma operação aceita um valor de fora | deixar a data de criação editável; um carimbo só | uma data de criação que se pode alterar não serve de registro histórico, e o carimbo da edição não pode apagar o da criação. O código inicial só grava `updatedAt`, com `Math.random()` no `version`, e em uma cena de cem | Adotada |
| Cena **sem carimbo** (os dados de partida não os têm) lê o carimbo ausente como valor nulo, e não como uma data inventada | preencher `createdAt` com a data de hoje ou com a data de gravação | inventar a data de criação seria o registro duvidoso que a decisão acima evita | Adotada |
| Dados: `position` e `productionId` **entram**; `columnId` e `version` **saem** de `api.json` | manter os campos do código inicial | `columnId` está incorreto em 95 de 100 cenas; `version` não tem significado | **Proposta** — aguarda confirmação |
| `position` é uma **chave de ordem com espaçamento** (1024, 2048…); soltar uma cena grava o ponto médio entre as vizinhas, e o fim da coluna grava a última mais 1024 | índice denso (0, 1, 2…), que reescreve todas as cenas seguintes | uma escrita por movimento, porque o servidor não tem transação e N escritas deixam a coluna inconsistente se uma falhar; cada coluna é paginada, e as cenas seguintes podem nem estar carregadas | Adotada |
| **Um único conjunto de dados compartilhado**, sem noção de usuário | `userId` enviado pelo cliente; um arquivo ou servidor por usuário | o enunciado não pede usuários, e um `userId` do cliente não isola nada; separar de verdade exige sessões no servidor | Adotada — ver [limitações](#8-limitações-conhecidas-do-desenho) |
| Os dados vivem em **`data/api.json`** (gravado pelo `json-server`, sobrevive a reiniciar); só os **testes** usam cópia em memória | persistência no navegador; banco de dados | verificado: o `POST` fica no arquivo após reiniciar; o enunciado define esta API | Adotada |
| Desenvolvimento manual sobre uma **cópia local** do `api.json` (`data/api.local.json`, ignorada pelo git) | gravar no `api.json` versionado | a cena criada à mão não entra no diff | **Proposta** — aguarda confirmação |
| Teste de contrato contra o `json-server` real em processo | `fetch` simulado | só o servidor de verdade reprova o verbo errado | Adotada |
| **As etapas são da produção**: `steps` embutida em cada produção, de `{ id, label, description }`, e a **ordem da lista é a ordem do fluxo**; a cena guarda em `step` o **id** da etapa | uma coleção `steps` global; guardar a posição da etapa na cena | produções diferentes têm fluxos diferentes; com o id, reordenar ou acrescentar etapas não reescreve as cenas, e a posição na lista não é um dado da cena | Adotada |
| `StepId` é um **número sem marca nominal**, único só dentro da produção; a validade se confere contra a lista (`parseStepId(steps, valor)`), e `parseStepNumber` só confere o formato | união fechada `1 \| 2 \| 3 \| 4 \| 5`; tipo de marca | o conjunto de etapas passou a vir do servidor, e uma marca obrigaria a alterar quase todo teste que cria uma cena. O id da etapa é número, e não texto como os outros ids: exceção deliberada, documentada em [`API.md`](../qualidade/API.md) | Adotada |
| `Board` é `Record<StepId, Column>` e se lê por `columnOf`, que devolve **coluna vazia** quando o quadro não tem a etapa | `undefined` para quem lê; erro | o índice do `Record` com `noUncheckedIndexedAccess` admite ausência, e uma cena numa etapa que a produção não tem simplesmente não aparece, sem derrubar a tela | Adotada |
| O quadro **espera a produção** (a lista de produções) antes de montar as colunas; produção ausente é "não encontrada" | montar as cinco colunas de sempre e corrigir depois | as colunas vêm das etapas da produção; mostrar colunas erradas por um instante seria mostrar um quadro que não existe | Adotada |
| A regra B1 (só avançar para a etapa seguinte) continua, e lê a lista da produção | regra fixa em 1→2→3→4→5 | a regra é do enunciado e não muda; o que muda é qual é a "seguinte" | Adotada |

---

## 4. Interface, Segurança, Desempenho e Observabilidade

Origem: [`INTERFACE.md`](../codigo/INTERFACE.md), [`SEGURANCA.md`](../qualidade/SEGURANCA.md),
[`PERFORMANCE.md`](../qualidade/PERFORMANCE.md), [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md).

| Decisão | Alternativa descartada | Motivo | Estado |
|---|---|---|---|
| **WCAG 2.2 AA** como critério de pronto, com roteiro manual no PR de interface | acessibilidade "quando der"; só automação | o diálogo do código inicial tem 8 elementos com problema crítico; a automação não vê leitor de tela | Adotada |
| Elementos nativos primeiro (o cartão vira `<button>`); `Field` como única peça de rótulo e erro | `div role="button"`; `aria-*` à mão | Enter e Espaço não abrem o cartão atual (medido) | Adotada |
| **Um diálogo por tela**, derivado da seleção | um diálogo por cena | 100 cenas, 100 diálogos | Adotada |
| Alternativa de **ponteiro único** e **sensor de teclado** ao arrastar | só arrastar com ponteiro | WCAG 2.5.7 | Adotada |
| Tokens semânticos, **nenhuma cor fixa** | cor fixa por componente | 11 cores fixas no `Card` ignoram o tema | Adotada |
| **Um** tema só se todos os pares passam; recomendado: dois temas por `prefers-color-scheme` | manter o tema claro, que nunca é usado | contraste testado nos tokens | **Proposta** — aguarda confirmação |
| Textos em **tabela por tela**, em português; `lang="pt-BR"` | texto digitado no JSX | um lugar para o idioma | Adotada |
| **CSP estrita por cabeçalho só em produção**; cabeçalhos numa fonte única (`config/securityHeaders.ts`) | CSP também em desenvolvimento; CSP por `<meta>` | o servidor de desenvolvimento serve script em linha | Adotada — a validar em navegador real |
| `sourcemap: 'hidden'`; mapas não publicados | `sourcemap: true` | os mapas publicam todo o código original | Adotada |
| Só configuração **pública** em `VITE_*`, com lista permitida conferida no build | confiar na revisão | tudo em `VITE_*` vai ao pacote público | Adotada |
| `pnpm audit --prod` **falha o gate** em alto/crítico | auditar de vez em quando | 13 avisos de produção passaram despercebidos | Adotada |
| Corrigir a **estrutura** (modal único, `memo`, agrupar uma vez) **antes** de qualquer biblioteca de desempenho | virtualizar de imediato | o defeito medido é renderização repetida | Adotada |
| Sem cache de dados do servidor no cliente; sem `@tanstack/react-query` | cache com TTL | dado velho é dado errado; o quadro tem estado próprio | Adotada |
| Porta `LogRecorder`; **`ActionId` explícito** por gesto, enviado como `X-Request-Id` | `console.*` direto; contexto ambiente | o navegador não tem contexto assíncrono ambiente | Adotada |
| Máscara **por nome de campo** + varredura **por padrão**; buffer circular em memória (500 linhas) | só uma das duas; `localStorage` | o padrão tem limite declarado; `localStorage` é legível por qualquer script da origem | Adotada |
| Diagnóstico **exportado pela pessoa**; sem telemetria externa | serviço de relatório de erro | sem servidor nosso, e sem decisão de exportar dado | Adotada |
| Console de **produção só com `warn` e acima** | tudo no console | o console da pessoa não é lugar de ruído | **Proposta** — aguarda confirmação |

---

## 5. Build, Pipeline e Fluxo

Origem: [`BUILD.md`](../qualidade/BUILD.md), [`CICD.md`](../qualidade/CICD.md),
[`COMMITS.md`](../runtime/COMMITS.md), [`TESTES.md`](../qualidade/TESTES.md).

| Decisão | Alternativa descartada | Motivo | Estado |
|---|---|---|---|
| **Node ≥ 26** (LTS), com `engines`, `.nvmrc` e `engine-strict` | Node compatível com 20 | verificado: o `jsdom` 31 exige `^22.22.2 \|\| ^24.15 \|\| >=26` | Adotada |
| **pnpm 10 exato**, instalado por `npm i -g` | `corepack`; `npx pnpm` | verificado: este Node não traz `corepack` | Adotada |
| `VITE_API_URL` obrigatória no build, conferida em `pnpm check:build` | build sem a variável | verificado: o build do código inicial chama `undefined/productions` | Adotada |
| **Layout** no `.editorconfig`, **estilo** no `.prettierrc`; o ESLint não formata | repetir layout nos dois, ou formatar pelo ESLint | o Prettier lê o `.editorconfig` (verificado); medido: 456 → 55 erros de lint | Adotada |
| **Lista comum de ignores**, conferida por `scripts/checkIgnores.mjs` | cada ferramenta com a sua lista | as listas já divergiam | Adotada |
| **Uma** fonte de formatação (`.prettierrc`); o ESLint não formata | `prettier/prettier` dentro do ESLint | medido: 456 → 55 erros de lint | Adotada |
| `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` | só `strict` | medido: 4 erros em `src/`, um deles é a causa do D11 | Adotada |
| `noImportCycles` como teste de arquitetura | aviso do empacotador | verificado: o Rolldown (Vite 8) não acusa ciclo | Adotada |
| CI no GitHub Actions: quatro trilhas paralelas, gate `CI`, ações por SHA | pipeline único | cada trilha tem uma responsabilidade, e um status check cobre todas | Adotada |
| *Runner* **self-hosted em container** (`tools/runner`), com Node 26 e pnpm 10.34.9 na imagem, conferidos contra o repositório; sem `setup-node` | *runner* hospedado pelo GitHub; `setup-node` e `npm i -g` por job | versões fixadas pela imagem e nenhum download por job; o risco (container não efêmero, código de PR dentro dele) é declarado em `CICD.md` | Adotada |
| Sem `taggear`/`release`; changelog por `git log` | ferramenta de changelog | não há release nem consumidor | Adotada |
| Conventional Commits em português, mensagem **em arquivo**, escopos fechados | histórico livre; `commitlint` e *hook* | changelog útil; sem dependência nem *hook* de instalação | Adotada |
| **Hooks locais** numa ferramenta própria em Rust (`tools/hooks`), **não versionada**, que repete os comandos do `pnpm` e confere formato, escopo e **idioma** da mensagem e dos comentários | hooks no repositório (`husky`, `commitlint`); scripts `.sh` | sem dependência nem *hook* de instalação para quem clona; o binário é robusto e testado, e o código dele segue a mesma regra de idioma (identificadores em inglês, documentação em português) | Adotada |
| Testes **baseline** (passam no código inicial) e de **contrato** (falham até a correção); cada correção traz o seu teste no mesmo commit | só testes novos | o enunciado pede comparar o antes e o depois | Adotada |
| Testes de adaptador com **`json-server` real em processo**, em ambiente `node` | `fetch` simulado; `jsdom` | verificado: o `fetch` do Node recusa o `AbortSignal` do `jsdom`; só o servidor real reprova o verbo errado | Adotada |
| `vi.mock`/`vi.spyOn` sobre código do projeto **proibidos**; fakes escritos à mão | *mock* de módulo | *mock* de detalhe quebra com a refatoração | Adotada |

---

## 6. Decisões em Aberto

Cada item tem uma **recomendação**; a confirmação é de quem decide o projeto.

| Tema | Pergunta | Recomendação | Onde está escrito |
|---|---|---|---|
| Navegador real | Adotar o **Playwright** para o "piscar" da coluna e para validar a CSP? | **Decidido: sim**, como trilha própria do CI (o *runner* já traz o Chromium); antes da refatoração, a coluna é escrita sem estado próprio (remove a causa) | [`TESTES.md`](../qualidade/TESTES.md#3-tipos-de-teste) |
| `json-server` | Declará-lo como `devDependency` para os testes de integração? | Sim: a mesma ferramenta do desafio, em processo | [`TESTES.md`](../qualidade/TESTES.md#4-o-servidor-real-em-testes-de-integração) |
| Roteamento | **Atualizar** (≥ 7.18) ou **remover** `react-router-dom`? | Remover: há uma única rota, e todos os avisos de produção estão nele | [`SEGURANCA.md`](../qualidade/SEGURANCA.md#9-cadeia-de-suprimentos) |
| Fonte | Autohospedar a fonte (`@fontsource-variable/inter`)? | Sim: o código inicial envia IP e `User-Agent` a um terceiro | [`SEGURANCA.md`](../qualidade/SEGURANCA.md#1-sem-telemetria-e-sem-terceiros) |
| Temas | Dois temas por `prefers-color-scheme`, ou remover o claro? | Dois temas, com os tokens testados | [`INTERFACE.md`](../codigo/INTERFACE.md#5-estilo-tokens-variantes-e-tema) |
| Otimismo | Otimista só para mover e reordenar? | Sim | [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md) |
| Console | Produção só com `warn` e acima? | Sim | [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md) |
| Identificador | O cliente gera o id da cena? | Sim (UUID) | [`API.md`](../qualidade/API.md) |
| Dados | `position` e `productionId` entram; `columnId` e `version` saem? | Sim | [`API.md`](../qualidade/API.md) |
| Cópia local dos dados | Usar `data/api.local.json` (em `.git/info/exclude`) no desenvolvimento manual? | Sim | [`API.md`](../qualidade/API.md#um-conjunto-de-dados-nenhum-usuário--limitação-do-desenho) |
| Hash no build | Incluir o hash do commit na versão? | Não, até haver pipeline de release | [`BUILD.md`](../qualidade/BUILD.md#3-versão-e-configuração-de-build) |

---

## 7. Bibliotecas

**Toda biblioteca entra com o critério de [`PERFORMANCE.md`](../qualidade/PERFORMANCE.md#como-se-decide-uma-biblioteca)
e de [`SEGURANCA.md`](../qualidade/SEGURANCA.md#9-cadeia-de-suprimentos)**: é
necessária, ou a plataforma resolve? Tem telemetria ou chamada de rede embutida
(rejeitada de imediato)? É mantida? Licença compatível? O projeto **não** está preso
ao que o código inicial usa: trocar ou remover é permitido, com registro.

### 7.1 Adotadas ou a acrescentar

| Biblioteca | Para quê | Alternativa descartada | Estado |
|---|---|---|---|
| `vitest` ^5.1, `jsdom` ^31, `@testing-library/react`, `user-event`, `jest-dom` | suíte de testes | Jest; testes sem biblioteca | Adotada (verificado: 19 de 19 testes iguais no conjunto novo) |
| `eslint-plugin-jsx-a11y` | acessibilidade no lint | só revisão | Adotada |
| `axe-core`, chamado por auxiliar próprio | acessibilidade nos testes | `vitest-axe` (parado desde jan/2025) | Adotada |
| `prettier` ^3.10 (direta) | formatação | formatação pelo ESLint | Adotada |
| `@vitest/coverage-v8` | gate de 100% de cobertura do que é testável | relatório sem gate; cobertura só por revisão | Adotada |
| `@playwright/test`, com o Chromium do sistema | testes em navegador real | Cypress; Playwright com navegador baixado (o Arch não declara as bibliotecas dele) | Adotada |
| `@dnd-kit/core` sozinho, atrás de uma peça nossa (`BoardDnd`): o `@dnd-kit/sortable` não foi adotado | reordenar na coluna | `@dnd-kit/sortable` (o domínio já calcula o lugar da cena em `placeInSlot`), `@dnd-kit/react`, `@hello-pangea/dnd`, `pragmatic-drag-and-drop` | Adotada |
| `json-server` (dev) | servidor real nos testes | `fetch` simulado | **Proposta** |
| `@fontsource-variable/inter` | fonte autohospedada | fonte do Google | **Proposta** |

### 7.2 Avaliadas e **não** adotadas (por enquanto)

| Biblioteca | Por que não | Reavaliar quando |
|---|---|---|
| `@tanstack/react-query` | o quadro tem estado próprio; o domínio devolve `Result` | houver mais entidades vindas do servidor |
| `@tanstack/react-virtual` | virtualizar interage com o arrastar | a medição pedir |
| React Compiler | não substitui o estado perto de quem o usa | depois da refatoração |
| `use()`/Suspense/Actions do React 19 | pressupõem erro por exceção | houver mais entidades |
| `useOptimistic` | amarra o desfazer ao fim da transição | — |
| `knip` | útil com milhares de arquivos; não validado como gate | a base crescer |
| `web-vitals` | só serviria ao log local | houver necessidade de medida |
| `rollup-plugin-visualizer`, `size-limit` | o script próprio basta; o visualizador só sob demanda | — |
| `commitlint`, `husky` | *hook* de instalação e dependência a mais | — |

### 7.3 Removidas ou movidas

| Biblioteca | Ação | Motivo |
|---|---|---|
| `react-router-dom` | atualizar para ≥ 7.18 **ou** remover (recomendado) | todos os avisos de produção estão nela |
| `daisyui` | removido do `manualChunks` | não existe no projeto; quebrava o build |
| `tailwindcss` | de `dependencies` para `devDependencies` | só é usado em tempo de build |
| ouvinte `storage` do código inicial | removido | nada gravava no `localStorage`; nunca era removido |

### 7.4 Versões **fixadas por verificação**

| Ferramenta | Versão | Por que não a mais nova |
|---|---|---|
| TypeScript | `~6.0.3` | o 7 não expõe a API clássica dos testes de arquitetura, e o `typescript-eslint` aceita só `<6.1.0` |
| ESLint | 9.x (`@eslint/js` ^9) | `eslint-plugin-jsx-a11y` e `eslint-plugin-import` declaram suporte só até o 9 |
| Vite / plugin-react | ^8.4 / ^6.3 | o plugin 6 exige o Vite 8; o Vite 8 só aceita `manualChunks` como função |
| Node | ≥ 26 | o `jsdom` 31 |

---

## 8. Limitações Conhecidas do Desenho

Limites **aceitos**, declarados para que ninguém os descubra em produção:

| Limitação | Consequência | O que a removeria |
|---|---|---|
| **Um único conjunto de dados, sem usuários** | todos veem e alteram as mesmas cenas; a última escrita vence | **camada de sessões de verdade**: identidade autenticada, dono gravado na cena e conferido pelo servidor a cada requisição ([`API.md`](../qualidade/API.md#um-conjunto-de-dados-nenhum-usuário--limitação-do-desenho)) |
| API aberta, sem autenticação nem validação | qualquer cliente cria, altera e apaga | servidor real ([`SEGURANCA.md`](../qualidade/SEGURANCA.md)) |
| Sem detecção de conflito entre abas ou pessoas | edição simultânea sobrescreve | versão ou `ETag` por cena, num servidor que a confira |
| **Cada produção tem o seu quadro** | a cena tem `productionId`, e o quadro de uma produção pede só as cenas dela; a página inicial é a lista de produções, e o quadro abre em `/producoes/:id` (decisão do usuário, a partir da dinâmica do código original, que abria numa lista de produções) | o `json-server` filtra por `productionId`, mas a produção que a cena nova recebe vem do endereço aberto |
| **O total de cenas de uma produção é uma consulta própria** | o cartão da produção mostra "N cenas": é um `GET` de uma cena com `productionId`, e só o cabeçalho de total é lido; N produções são N consultas | um recurso que já devolvesse a contagem por produção |
| **Sem prazo nem agendamento das cenas** | uma cena não carrega um prazo, como numa tarefa agendada: o código inicial não tem o conceito, e ele não faz parte da migração | **melhoria futura**, depois de a migração do código inicial terminar: um campo próprio, distinto da data de gravação e dos carimbos de tempo |
| Persistência em arquivo, sem transação | uma reinicialização no meio de uma escrita pode deixar o arquivo inconsistente (**não testado**) | banco de dados |

Um `userId` escolhido pelo cliente **não** remove nenhuma delas: só organiza a
visão.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Decisão sem a alternativa descartada | os quatro campos, sempre |
| Apagar a linha de uma decisão que mudou | marcar **Substituída por…** e manter |
| Biblioteca nova sem registro neste documento | o registro entra no PR que a traz |
| Decisão **Proposta** tratada como fechada no código | confirmar antes (seção 6) |
| Escolher a versão mais nova sem verificar o conjunto | seção 7.4: verificar e registrar |
| Repetir a justificativa em comentário nos arquivos | o comentário referencia esta página |

---

## Checklist

- [ ] A decisão afeta mais de um arquivo, uma biblioteca, uma versão ou descarta algo que seria proposto de novo?
- [ ] O registro tem os quatro campos, com a alternativa descartada e a evidência?
- [ ] A linha entrou no mesmo PR que a introduz?
- [ ] Se substitui outra, a antiga continua, marcada como substituída?
- [ ] Se é biblioteca: critérios aplicados, peso medido, `dependencies` × `devDependencies` certo?
- [ ] Se estava em aberto (seção 6): foi confirmada, e a linha passou a **Adotada**?

---

**[Índice →](../../PADRONIZACAO_INDEX.md)**
