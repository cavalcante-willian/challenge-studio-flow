[← Índice](../../PADRONIZACAO_INDEX.md) · [← CONDICIONAIS.md](CONDICIONAIS.md)

# Documentação de Código — TSDoc

> **Escopo**: o princípio, o escopo e as regras de revisão da documentação de
> código do projeto, em **TSDoc** (`/** … */`), com a forma de impor a regra por
> teste. Os exemplos usam o domínio do **Studio Flow**: cenas que avançam por
> etapas num kanban. As particularidades do formato estão em
> [Formato TSDoc](#formato-tsdoc).
>
> **Nota sobre exemplos**: os trechos de código abaixo são ilustrativos — a
> regra normativa é o texto conceitual, não os nomes ou estruturas exibidos. O
> **código** é em inglês; **toda documentação e todo comentário** são em
> português.

## Sobre Este Documento

Define o **escopo, o formato e a profundidade** da documentação de código
exigida no projeto, via **TSDoc** — o único sistema de documentação de código.

**Objetivo**: que qualquer leitor — colaborador novo, revisor, o próprio autor
meses depois — entenda **o que** o elemento faz e **por que** existe, sem
precisar abrir a implementação. É a mesma tese de
[`CONDICIONAIS.md`](CONDICIONAIS.md): o projeto é lido por humanos, e
documentação é o que permite ler sem executar o código mentalmente.

Como o projeto tem **uma peça por arquivo** (ver
[`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)), a documentação tem uma
consequência prática: **o TSDoc de uma peça fica na própria peça**, e quem
abre o arquivo certo encontra o contrato sem precisar de mais nada. Essa
é a contrapartida de ter arquivos pequenos: cada um se explica sozinho.

---

## Formato TSDoc

| Tema | Regra neste projeto |
|---|---|
| Formato | TSDoc: `/** … */`, `@param nome - texto`, `@returns`, `{@link Símbolo}`, `@remarks`, `@example`, `@see`, `@deprecated` |
| Marcação | **Markdown** simples dentro do comentário (`` `código` ``, listas, blocos cercados). O TSDoc o admite; HTML não é usado |
| `@param` | sempre com hífen entre o nome e a descrição: `@param scene - a cena que se move` |
| Tipos | **nunca** repetidos no comentário: o tipo já está na assinatura. O comentário diz o que a assinatura não diz |
| Falhas | função que devolve `Result` documenta **cada variante de erro** no `@returns` (não usa `@throws`, porque não lança) |
| `@throws` | só onde a função **lança de verdade**, o que no projeto acontece apenas em fronteira com API externa (ver [`ERROS.md`](../qualidade/ERROS.md)) |
| Referência a outro símbolo | `{@link NomeDoSimbolo}`; a regra descrita em outro lugar é referenciada, não copiada |
| Exemplo | `@example` com bloco de código (não executa) — o exemplo que importa vira **teste** |
| Doc de pasta | `README.md` em cada pasta de `domain` e `application` (não há barrel `index.ts`, então não há `@packageDocumentation`) |
| Idioma | português; nomes de código em inglês; termos técnicos sem tradução ficam como estão |

---

## Princípio

A documentação é **parte do contrato**, não um anexo opcional:

- Export sem TSDoc = **revisão rejeita** (e o teste de documentação falha, ver
  [Ferramentas](#ferramentas--imposição-por-teste)).
- Função que devolve `Result` sem descrever **cada falha possível** = revisão
  rejeita.
- Decisão não óbvia (por que a pressão do ponteiro só ativa o arrastar após
  200 ms, por que a data é comparada como texto e não como `Date`, um
  workaround de comportamento do navegador) sem explicação = revisão pede
  ajuste.
- Comentário que só parafraseia o nome do item = revisão pede remoção.
- Documentação que **descreve comportamento antigo** = pior que ausência de
  documentação — atualiza ou remove.

Um nome bem escolhido já diz **o quê**. Comentário e TSDoc existem para o que o
nome não consegue carregar: uma invariante, uma decisão numérica, um contrato de
posse de recurso, um caso de borda.

```ts
// PROIBIDO — só repete o nome da função
/** Avança a cena. */
export const advanceScene = (scene: Scene, to: StepId): Result<Scene, MoveSceneError> => { /* ... */ };

// CORRETO — carrega o contrato que o nome não expressa
/**
 * Devolve a cena na etapa `to`, sem alterar a cena recebida (a cena é imutável).
 *
 * @remarks
 * A regra "só avança para a etapa imediatamente seguinte" mora em {@link canMove};
 * esta função apenas a aplica. Não consulta a API nem a data de gravação: isso é
 * responsabilidade do caso de uso `moveScene`.
 *
 * @param scene - a cena que muda de etapa
 * @param to - a etapa de destino; precisa ser a seguinte à etapa atual da cena
 * @returns a cena com a etapa nova, ou falha:
 *   - `invalidTransition` quando `to` não é a etapa imediatamente seguinte
 *     (inclui voltar, pular etapas e ficar na mesma);
 *   - `sceneAlreadyFinished` quando a cena já está na última etapa.
 */
export const advanceScene = (scene: Scene, to: StepId): Result<Scene, MoveSceneError> => { /* ... */ };
```

---

## Ferramentas — Imposição por Teste

Documentação que ninguém verifica envelhece em silêncio. Por isso a regra é
**imposta por teste**, no mesmo modelo dos testes de arquitetura de
[`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md): um teste lê o código de `src/`
com a **API do próprio compilador do TypeScript**, que já é uma dependência de
desenvolvimento, e **falha** quando encontra documentação ausente. Não é
necessária nenhuma biblioteca nova.

```ts
// tests/architecture/exportsAreDocumented.test.ts — resumo do mecanismo
// Lê cada arquivo de `src/` como árvore sintática e acusa:
//   1. todo `export` (função, constante, tipo, interface, componente) sem comentário TSDoc;
//   2. toda propriedade de uma `interface` ou de um tipo-objeto exportado sem comentário TSDoc
//      (é o que documenta as props de um componente e os campos de um erro).
// Quando a lista de acusações não é vazia, o teste falha e imprime "arquivo: o que falta".
```

O mecanismo de detecção foi verificado: ele acusa o export sem comentário e a
propriedade sem comentário, e deixa passar o que está documentado. As demais
verificações abaixo entram no mesmo teste e **devem ser validadas ao
implementar**:

| Verificação | Como |
|---|---|
| Todo `export` e toda propriedade de tipo exportado tem TSDoc | teste de documentação (acima) |
| Toda pasta de `domain` e `application` tem `README.md` | o mesmo teste, listando as pastas |
| A primeira frase termina com ponto e não é vazia | o mesmo teste, sobre o texto do comentário |
| Sintaxe TSDoc válida (`@param` sem hífen, tag desconhecida) | opcional: um *plugin* de lint de TSDoc. Adicionar essa dependência é uma **decisão**, e entra em [`DECISOES.md`](../fundamentos/DECISOES.md) |
| Comentário em português, sem narrar o óbvio, sem repetir o nome | **revisão** — nenhuma ferramenta decide isso |

**`@example` não executa**: o exemplo fica ilustrativo e pode desatualizar sem
quebrar nada — por isso a regra de
[Exemplos Viram Teste](#exemplos-são-ilustrativos--viram-teste): o
comportamento que importa vira teste real em `tests/`, e não só exemplo no
comentário.

**Formato do primeiro período**: o resumo de uma listagem é a **primeira frase**
(até o primeiro ponto seguido de espaço). Ela precisa ser completa e terminar
com ponto — não coloque abreviações com ponto ("etc.", "p. ex.") antes do fim da
primeira frase.

---

## Árvore de Decisão: Documentar?

```text
Estou criando ou alterando um elemento
│
├─ É exportado (ou é propriedade de um tipo exportado)?
│   ├─ Não ──> (em src/ não deve existir: toda função é exportada e tem arquivo próprio,
│   │          ver ESTRUTURA.md). Se for uma constante ou expressão local com regra,
│   │          invariante ou decisão não óbvia:
│   │          ├─ Não ──> sem doc — nome claro basta
│   │          └─ Sim ──> comentário `//` curto, explicando o porquê
│   │
│   └─ Sim ──> É um alias que só renomeia outro tipo, ou uma propriedade cujo
│              nome e tipo já são o contrato completo e sem regra?
│               ├─ Sim ──> doc curta de uma linha (a exigência de existir continua)
│               └─ Não ──> TSDoc completo: resumo, casos de ausência/falha,
│                          efeitos colaterais, posse de recurso
```

> Diferente de outras abordagens, **existir é sempre obrigatório** para o que é
> exportado: o que a árvore gradua é a **profundidade**, não a presença. Um
> export sem nenhuma linha de comentário não passa no teste de documentação.

---

## Escopo Obrigatório

| Elemento | Obrigatório |
|---|---|
| Funções, tipos, constantes e interfaces exportados de `domain` e `application` | **SIM** |
| Cada variante de uma união discriminada (`kind`) | **SIM** — quando ocorre e o que o consumidor deve fazer |
| Cada variante de erro de domínio | **SIM** — quando ocorre e o que o chamador deve fazer (ver [`ERROS.md`](../qualidade/ERROS.md)) |
| Interface de porta (`domain/ports`) | **SIM**, com ênfase em qual contrato todo adaptador concreto precisa cumprir |
| Adaptador que toca API externa (`fetch`, `localStorage`, eventos do navegador, `console`) | **SIM**, documentando o comportamento esperado da API e o que fazer quando ela falhar (ver [`API.md`](../qualidade/API.md), [`ERROS.md`](../qualidade/ERROS.md)) |
| Caso de uso de `application` | **SIM** — pré-condições, quais falhas devolve, efeitos colaterais e eventos de log que emite |
| Componente React | **SIM** — o que renderiza, props (cada uma documentada), estados de interface que cobre e comportamento de acessibilidade |
| Hook | **SIM** — o que devolve, que efeitos dispara e o que limpa ao desmontar |
| Propriedade de interface/tipo-objeto exportado (props, comandos, eventos) | **SIM** — uma linha basta quando o nome e o tipo dizem tudo |
| `README.md` de cada pasta de `domain` e `application`, e de cada camada | **SIM** |
| Constante com decisão numérica por trás (atraso, tolerância, limite, tamanho de página) | **SIM** — por que aquele número, não só o que ele é |
| Variável local | **proibido** — use bom nome em vez de comentário |
| Comentário que narra o óbvio | **proibido** |

---

## Formato Padrão

A primeira frase começa pelo nome do elemento (tipo) ou pela forma verbal dele
(função) e descreve **contrato e porquê** — não repete a assinatura.

### Doc de Pasta (`README.md`)

Como o projeto não usa barrel (`index.ts`), cada pasta de conceito de `domain` e
de `application` documenta a si mesma por um `README.md` curto. Ele diz o que
mora ali e o que **não** mora:

```markdown
# domain/scene

Regras e tipos da **cena**: o que é uma cena, como ela avança de etapa e quando
sua data de gravação é válida.

Não conhece React, `fetch` nem o navegador. Nada aqui pode importar de
`application`, `infrastructure`, `presentation` ou `composition`.

## O que mora aqui

- `Scene` — o tipo da cena (imutável).
- `advanceScene` — a única forma de mudar a etapa de uma cena.
- `rule/` — as regras com nome (`isImmediateNextStep`, `isNotInThePast`).
```

### Interface de Porta

A primeira frase descreve o **contrato e o papel** — não cada função (elas têm
doc própria).

```ts
/**
 * Contrato implementado por cada fonte de dados de cenas.
 *
 * @remarks
 * A camada de aplicação depende apenas desta porta, nunca de uma implementação
 * concreta — isso permite injetar um fake em teste. A escolha do adaptador acontece
 * na raiz de composição, uma única vez (ver `CONDICIONAIS.md`).
 */
export interface SceneGateway {
  /**
   * Grava a cena e devolve o que a API confirmou.
   *
   * @remarks
   * O estado da interface só deve mudar depois desta confirmação: uma gravação que
   * falha não pode deixar a tela mostrando um dado que o servidor não tem.
   *
   * @param scene - a cena completa, já validada
   * @returns a cena confirmada, ou falha:
   *   - `sceneNotFound` quando o servidor responde 404;
   *   - `conflict` quando responde 409;
   *   - `networkFailure` quando a requisição não chega ao servidor —
   *     falha é retorno, não exceção.
   */
  save(scene: Scene): Promise<Result<Scene, SceneGatewayError>>;
}
```

> No código real cada operação da porta é uma interface própria em arquivo
> próprio (`SceneSaver`), e `SceneGateway` apenas as compõe — uma peça por
> arquivo, como no resto do projeto.

### Função e Caso de Uso

Descreve comportamento e, principalmente, os **casos de ausência e de falha** —
cada resultado possível, sem exceção silenciosa.

```ts
/**
 * Move uma cena para a etapa seguinte e persiste a mudança.
 *
 * @remarks
 * Ordem dos passos: valida a transição, grava na API.
 * A tela só reflete a mudança depois que a gravação é confirmada.
 * Emite os eventos `scene.moved` (sucesso) e `scene.move_rejected` (falha), ambos
 * com o `actionId` da ação do usuário (ver `OBSERVABILIDADE.md`).
 *
 * @param gateway - a porta de gravação de cenas
 * @param command - a cena e a etapa de destino pedidas pelo usuário
 * @returns a cena movida, ou falha `invalidTransition`, `sceneAlreadyFinished` ou
 *   qualquer falha de `SceneGateway.save`
 */
export const moveScene = (gateway: SceneGateway, command: MoveSceneCommand): Promise<Result<Scene, MoveSceneError>> => { /* ... */ };
```

### Componente e Hook

O componente descreve **o que renderiza e para quem**; cada prop é documentada
na interface, e o comportamento de acessibilidade faz parte do contrato.

```tsx
/** Propriedades de {@link SceneCard}. */
export interface SceneCardProps {
  /** A cena exibida. */
  readonly scene: Scene;
  /** Chamado com a cena quando o usuário abre o detalhe (clique ou tecla Enter). */
  readonly onOpen: (scene: Scene) => void;
}

/**
 * Cartão de uma cena dentro de uma coluna do quadro.
 *
 * @remarks
 * É arrastável (ponteiro ou teclado) e abre o detalhe da cena ao ser ativado.
 * Enquanto é arrastado, o cartão original continua na coluna, esmaecido; o que o
 * usuário vê sob o ponteiro é o `SceneDragPreview`.
 * Não decide o que mostrar: recebe a cena pronta.
 */
export const SceneCard = ({ scene, onOpen }: SceneCardProps) => { /* ... */ };
```

```ts
/**
 * Mantém o estado de carregamento das cenas e o recarrega sob demanda.
 *
 * @remarks
 * Dispara uma busca ao montar. Se o componente desmontar antes da resposta, a
 * resposta é descartada (ver `ASSINCRONIA.md`) — nenhum estado é atualizado depois
 * do desmonte.
 *
 * @returns o estado (`idle`, `loading`, `failure` ou `success`) e `reload`, que
 *   repete a busca
 */
export const useScenes = (): UseScenesResult => { /* ... */ };
```

### Variante de União e de Erro

Cada variante descreve **quando ocorre** e **o que o chamador deve fazer**.

```ts
/**
 * Falhas possíveis ao mover uma cena.
 *
 * @remarks
 * Cada variante é um arquivo próprio; esta união apenas as reúne.
 */
export type MoveSceneError = InvalidTransition | SceneAlreadyFinished;

/**
 * A etapa de destino não é a imediatamente seguinte à da cena.
 *
 * @remarks
 * Acontece ao voltar, pular etapas ou soltar na mesma coluna. A interface deve
 * recusar o arrastar, sem mostrar mensagem de erro (é uma ação inválida, não uma
 * falha do sistema). Repetir o pedido falha da mesma forma.
 */
export interface InvalidTransition {
  /** Discriminante da variante. */
  readonly kind: 'invalid-transition';
  /** A etapa em que a cena está. */
  readonly from: StepId;
  /** A etapa pedida. */
  readonly to: StepId;
}
```

### Adaptador Que Toca API Externa

Documentar o comportamento esperado da API é **obrigatório** aqui — é o ponto
onde o adaptador toca um sistema fora do controle direto do projeto.

```ts
/**
 * Grava cenas na API REST via `fetch`.
 *
 * @remarks
 * **Comportamento conhecido da API**: o json-server aceita `PUT` e `PATCH` em
 * `/scenes/:id` e responde 404 quando o id não existe. Ele **não** aceita `POST`
 * nessa rota. `fetch` só rejeita a promessa em falha de rede; um status 4xx/5xx
 * **resolve** normalmente, então a resposta precisa ser inspecionada. Este
 * adaptador converte as duas situações em `Result`, e **nunca lança**.
 */
export const httpSceneSaver = (http: HttpClient): SceneSaver => { /* ... */ };
```

### Constante Com Decisão Numérica

```ts
// CORRETO — documenta a decisão que o nome não carrega
/**
 * Atraso, em milissegundos, para o arrastar começar.
 *
 * @remarks
 * 200 ms separa o clique (que abre o detalhe da cena) do início do arrastar. Sem
 * esse atraso, todo clique viraria um arrastar de zero pixels e o detalhe nunca
 * abriria. Valor escolhido por tentativa em tela de toque e mouse; se mudar, reveja
 * também {@link DRAG_TOLERANCE_PX}.
 */
export const DRAG_ACTIVATION_DELAY_MS = 200;

// ERRADO — só diz o que o nome já diz
/** Atraso do arrastar. */
```

### Exemplos São Ilustrativos — Viram Teste

`@example` **não executa** — um exemplo solto pode ficar desatualizado
silenciosamente. Quando o comportamento exemplificado importa o suficiente para
ser verificado, ele vira um teste real em `tests/` (ver
[`TESTES.md`](../qualidade/TESTES.md)) e o comentário referencia o teste.

````ts
/**
 * @example
 * ```ts
 * canMove(1, 2); // true
 * canMove(1, 3); // false: não pula etapas
 * canMove(3, 2); // false: não volta
 * ```
 *
 * @see tests/domain/step/canMove.test.ts — os casos de borda estão cobertos lá
 */
export const canMove = (from: StepId, to: StepId): boolean => nextStepsOf[from].includes(to);
````

---

## O Que **Não** Documentar

| Situação | Correto |
|---|---|
| Variável local com nome descritivo | Sem comentário — use bom nome |
| Tipo que o compilador já infere e que não carrega regra | Sem comentário sobre o tipo; o TSDoc fala do contrato |
| Comentário que repete o nome do identificador | Remover ou reescrever |
| Estrutura de controle óbvia, acima de um `if` autoexplicativo | Remover — ver [`CONDICIONAIS.md`](CONDICIONAIS.md) |
| Regra que já está descrita em doc de outro símbolo | Referenciar por `{@link}`, não copiar |
| `@param nome - o nome` (descrição que só repete o parâmetro) | Descrever o que o valor significa e que restrição ele tem, ou omitir o `@param` quando o nome basta |

---

## O Que Nunca Vira Comentário

- Referência ao histórico ("adicionado para corrigir o bug #4", "antes isso
  vivia em outro arquivo") — isso é conteúdo de commit/PR, não de código;
  apodrece conforme o código evolui.
- Explicação de sintaxe da própria linguagem ("incrementa `i` em 1").
- Comentário de bloco de várias linhas explicando uma função inteira quando
  quebrar a função em partes menores e bem nomeadas resolveria melhor.
- Código comentado ("desligado por enquanto") — o histórico guarda isso.
- Repetir o que o [`DECISOES.md`](../fundamentos/DECISOES.md) já decidiu — ver
  seção seguinte.

---

## Comentários Inline

Use `//` para explicar uma linha específica cujo raciocínio não é óbvio a partir
do código — nunca para narrar o óbvio.

```ts
// CORRETO — decisão provisória marcada como tal, não disfarçada de definitiva:
// TODO com identificador rastreável, nunca comentário comum referenciando o
// estágio atual do projeto (ver "O Que Nunca Vira Comentário")
// TODO(PEND-12): tamanho de página conservador, sem dado real de uso ainda — revisar.
export const MAX_PAGE_SIZE = 100;

// ERRADO — narra o óbvio
// Verifica se a etapa é a última
if (scene.step === FINAL_STEP) { /* ... */ }
```

> `TODO`/`FIXME` são tolerados como marcador temporário — devem referenciar um
> item rastreável (o identificador definido em
> [`COMMITS.md`](../runtime/COMMITS.md)) e ser removidos antes do merge:
> `// TODO(PEND-12): suportar desfazer a movimentação`.

---

## `DECISOES.md` vs. Comentário Inline

Uma decisão que afeta múltiplos arquivos ou é escolha de arquitetura (por que o
domínio não conhece React, por que o log passa por uma porta, por que não há
barrel) vai em [`DECISOES.md`](../fundamentos/DECISOES.md), nunca repetida como
comentário em cada arquivo afetado — o comentário inline **referencia** a
decisão por nome/link quando relevante, não a reexplica.

---

## READMEs Por Camada

O projeto é **uma aplicação única** com pastas por camada (ver
[`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)). Cada camada (`domain`,
`application`, `infrastructure`, `presentation`, `composition`) tem seu
`README.md` na raiz da pasta, contendo:

- Propósito da camada
- Pastas internas e o que mora em cada uma
- Principais dependências externas (e as que ela **não** pode ter — fronteira
  de dependência, ver
  [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#regra-de-dependência))
- Como executar os testes específicos dessa camada
- Exemplos de uso rápido (quando aplicável)

```markdown
# domain

Camada de domínio. Contém os tipos do negócio (cena, etapa, regra), o `Result`,
a hierarquia de erros e as interfaces de porta (contratos).

Não depende de nenhuma outra camada do projeto, nem de React, nem do navegador.

## Testes

    pnpm vitest run tests/domain
```

> **Como é uma aplicação única, a fronteira não é imposta pelo compilador**:
> um `import` de `domain` para `presentation` compila. Ela é imposta por
> **revisão** e por um teste de arquitetura que falha quando `domain` importa
> React ou outra camada — ver
> [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md).

### O README Evolui Com o Projeto — Regra Vinculante

Uma camada corre em duas situações distintas: **nasce** com um escopo e pode
permanecer aquilo, ou **evolui** — ganha peças, muda contrato, muda fronteira de
dependência. Nos dois casos o README é a descrição do que a camada *é agora*; ele
**não é um texto de nascimento**.

A consequência de deixar de acompanhar é direta e cara: se o README não
acompanha, **para saber o que mudou é preciso ler todos os arquivos da camada e
comparar com os diffs dos commits** — que é exatamente o custo de leitura que
toda esta padronização existe para eliminar. O README desatualizado não é
neutro: é ativo, porque descreve algo que não é mais verdade e obriga o leitor a
desconfiar de toda a documentação.

Regras:

1. **Todo PR que altera contrato público da camada** (export novo, removido ou
   com assinatura mudada, dependência nova ou removida) **atualiza o README da
   mesma camada no mesmo PR**. O revisor cobre isso no review — mudou a
   camada, mudou o README.
2. **README que contradiz o código é bug de documentação** — tem a prioridade
   de correção de um bug comum, não a de "melhoria de docs".
3. **O que mudou, e por quê, fica no commit/PR; o que *é* fica no README.** O
   README não acumula histórico narrativo — ele é regerado para descrever o
   estado atual.

### Registro de Evolução

Para que a pergunta "o que agregou esta camada?" seja respondida **sem varrer
diffs**, cada README de camada termina com um bloco de registro com os
commits/PRs estruturantes — apenas os que mudaram o *contrato* da camada, não o
histórico completo de linhas (isso é trabalho de `git log`, não de
documentação):

```markdown
## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #1 | Nasceu a camada: `canMove` e `nextStepsOf` extraídos do componente `Studio` |
| #2 | `SceneGateway` ganhou `save` com `Result` — o erro de API deixa de ser silencioso |
| #3 | Fronteira de dependência: proibido importar `react` |
```

Critério de entrada: **mudança de contrato** (assinatura, dependência,
fronteira). PRs de correção interna sem efeito no contrato não entram — para
esses, `git log` é a ferramenta certa, e o README aponta esse comando:

```markdown
## Histórico de mudanças internas

    git log --oneline -- src/domain/
```

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Export sem TSDoc | Adicionar — primeira frase começa pelo nome do item |
| Doc igual ao nome | Descrever contrato, casos de ausência/falha e posse de recurso, não traduzir o nome |
| Doc em inglês | Reescrever em português (termos técnicos sem tradução ficam como estão) |
| Comentário que narra o óbvio | Remover |
| Função que devolve `Result` sem descrever os casos possíveis | Documentar cada variante de falha no `@returns` |
| `@param` sem hífen, ou repetindo o tipo da assinatura | Escrever `@param nome - o que significa`, sem o tipo |
| `@throws` em função que não lança | Remover — a falha é o `Result` |
| Adaptador sobre API externa sem nota de comportamento esperado | Adicionar nota: o que a API faz no caso de borda e o que fazer quando falha |
| TSDoc desatualizado (descreve comportamento antigo) | Atualizar ou remover — doc que mente é pior que ausência de doc |
| Props de componente sem documentação | Documentar cada propriedade da interface |
| Hook sem descrição de efeitos e de limpeza | Documentar o que dispara e o que é desfeito ao desmontar |
| `TODO` sem identificador rastreável | Criar o item antes do PR ou remover o `TODO` |
| Pasta de `domain`/`application` sem `README.md` | Todo conceito precisa de um |
| PR altera contrato público da camada sem atualizar o README | Atualizar o README no mesmo PR — ver [READMEs Por Camada](#o-readme-evolui-com-o-projeto--regra-vinculante) |
| README descrevendo contrato que já mudou | Corrigir como bug de documentação, não como "melhoria de docs" |
| Mesma regra documentada em dois símbolos | Manter em um, referenciar por `{@link}` no outro |
| HTML dentro do TSDoc | Usar Markdown (`` `código` ``, listas, blocos cercados) |
| Decisão de arquitetura repetida como comentário em vários arquivos | Registrar em `DECISOES.md` e referenciar |

---

## Checklist de Autor

- [ ] Toda pasta de `domain` e `application` tem `README.md`, e toda camada tem o seu?
- [ ] Todos os exports têm TSDoc iniciando pelo nome do elemento?
- [ ] Toda propriedade de interface/tipo exportado tem comentário (props, comandos, eventos, variantes)?
- [ ] Funções que devolvem `Result` descrevem cada falha possível no `@returns`?
- [ ] Cada variante de erro descreve quando ocorre e o que o chamador deve fazer?
- [ ] Todo adaptador sobre API externa documenta o comportamento esperado e o risco de falha?
- [ ] Componentes e hooks documentam o que renderizam, seus efeitos e o que limpam?
- [ ] Constantes com decisão numérica explicam o número, não o nome?
- [ ] Comentários estão em português técnico, objetivos e sem ambiguidade?
- [ ] Nenhum comentário é redundante com o nome do elemento?
- [ ] Nenhum `TODO`/`FIXME` sem identificador rastreável?
- [ ] O README da camada foi atualizado no mesmo PR, se o contrato público mudou?
- [ ] O teste de documentação (`tests/architecture`) passa?

## Checklist de Review

- [ ] O TSDoc permite usar o símbolo sem abrir a implementação?
- [ ] Os casos de ausência/falha estão descritos e coerentes com as variantes reais de erro?
- [ ] Todo adaptador sobre API externa documenta o comportamento esperado sem ambiguidade?
- [ ] Alguma decisão não óbvia (atraso, limite, workaround do navegador) ficou sem explicação?
- [ ] A documentação é coerente com [`ERROS.md`](../qualidade/ERROS.md) e com o vocabulário já usado no código?
- [ ] Algum `@example` que devia virar teste ficou só no comentário?
- [ ] O README das camadas afetadas descreve o estado atual do contrato (não o de quando nasceu)?

---

**[Estrutura →](../fundamentos/ESTRUTURA.md)**
