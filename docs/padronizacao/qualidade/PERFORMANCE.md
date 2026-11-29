[← Índice](../../PADRONIZACAO_INDEX.md) · [← ERROS.md](ERROS.md)

# Performance — React / Vite / TypeScript

> **Escopo**: o que sustenta uma interface rápida e previsível em **React 19 +
> Vite + TypeScript**, falando com uma API REST. Das 11 seções, **9 se aplicam**,
> **1 só descreve o que não se aplica** (mídia) e **1 é uma recusa de propósito**
> (cache de dados no cliente — ver
> [seção 5](#5-cache-de-dados-no-cliente--recusado-de-propósito)). Ver
> [Particularidades de React e Vite](#particularidades-de-react-e-vite) e
> [Como Se Decide Uma Biblioteca](#como-se-decide-uma-biblioteca).
>
> **Nota sobre exemplos**: os trechos de código e parâmetros abaixo são
> ilustrativos — a regra normativa é o texto conceitual. **Os números de
> medição** (renderizações, nós de DOM, tempos, tamanho de pacote) são os de
> [`docs/medicoes/01-baseline-renderizacoes.md`](../../medicoes/01-baseline-renderizacoes.md),
> medidos no código inicial **antes** de qualquer refatoração, com o ambiente
> descrito lá. **Os valores de orçamento e de timeout são pontos de partida, não
> medições**: a [seção 8](#8-medir-antes-de-otimizar) manda decidi-los com
> medição.
>
> **Documentos relacionados**: [`TESTES.md`](TESTES.md),
> [`ERROS.md`](ERROS.md), [`API.md`](API.md),
> [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md) e
> [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md).

Define o que sustenta uma interface rápida e previsível neste quadro de cenas:
renderização sem trabalho desnecessário, listas limitadas, payload enxuto,
estruturas de busca, a decisão de **não** cachear dados no cliente, o peso do
pacote, trabalho curto na thread principal, medição antes de otimização,
timeouts e limites e compressão.

**O ponto de partida do código inicial** (que este documento existe para impedir
que se repita): para **uma única edição de uma cena**, o quadro renderiza **de
novo todas as cenas e todos os modais** — com 1000 cenas, 1000 `Scene` e 1000
`Modal`, cerca de 105 ms de renderização, mesmo no build de desenvolvimento; há
**um `Modal` montado por cena**, embora só um possa estar aberto; o DOM cresce
**5 nós por cena**; e a tela busca **a tabela inteira** de cenas, sem limite.
**Medido** — [seção 8](#linha-de-base-do-código-inicial--medida).

---

## Particularidades de React e Vite

| Tema | Regra neste projeto |
|---|---|
| Renderização | um componente renderiza de novo quando **o pai renderiza** ou quando seu estado/contexto muda; sem `memo`, **toda a árvore abaixo** acompanha. A regra vira "estado perto de quem o usa" e "fronteiras de `memo` nas listas" |
| Identidade de função e objeto | `onUpdate={(s) => …}` **é uma função nova a cada render**: derrota o `memo` do filho. Callbacks e objetos passados a peças memoizadas têm identidade estável |
| Lista | `key` é o id do domínio, nunca o índice ([`VALORES.md`](../codigo/VALORES.md#3-ids-como-tipos-de-valor)) |
| Compilador | o **React Compiler** (1.0.0) memoiza automaticamente; é uma opção avaliada, não a correção (ver abaixo) |
| Build | `vite build`: *tree-shaking*, *code-splitting* e nomes com *hash*; relatório de tamanho por arquivo |
| Medição | `React.Profiler` (sem dependência), `performance.now()`, o painel Performance do navegador |
| Thread | **uma só thread** para JavaScript, renderização e eventos: trabalho longo na interface trava a tela |
| Dados do servidor | `fetch` + `AbortController`; o estado fica no reducer do quadro |
| Cache de saída | **Recusado** para dados no cliente (dado desatualizado é dado errado) |
| Compressão | feita pelo servidor/host; o build gera os arquivos para ela |

---

## Como Se Decide Uma Biblioteca

Este projeto **não é limitado ao que o código inicial já usa**: uma biblioteca
pode ser **adotada** ou **trocada** quando resolve um problema **medido** melhor do
que o código próprio. Isto **não** é licença para acrescentar por conveniência.
A decisão tem critérios, e cada adoção entra em
[`DECISOES.md`](../fundamentos/DECISOES.md) com a alternativa descartada:

1. **Há um problema medido ou um requisito**, e não uma sensação.
2. **O custo do código próprio é maior** que o da dependência (manutenção,
   casos de borda, acessibilidade).
3. **Está mantida e declara suporte ao React 19** (conferido no registro).
4. **Cabe na arquitetura**: não quebra a regra de dependência nem exige que o
   domínio importe React ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)).
5. **O peso no pacote é conhecido** e cabe no orçamento da
   [seção 6](#6-pacote-peso-do-javascript-entregue).
6. **Pode ser removida**: fica atrás de uma peça nossa, para trocar sem refazer o
   projeto.

**Candidatas avaliadas para desempenho** (versões e datas conferidas no
registro do npm em 2026-11-27; todas declaram suporte ao React 19):

| Candidata | Para quê | Veredito |
|---|---|---|
| **`@tanstack/react-virtual`** 3.14 | virtualizar listas (renderizar só o que aparece) | **Não agora.** Só se a medição, **depois** da correção estrutural, ainda estourar o orçamento. Se adotada, a preferida: é sem marcação própria (combina com Tailwind) |
| `react-window` 2.5 · `react-virtuoso` 4.18 | o mesmo | descartadas em favor da anterior; ver o risco com o arrastar na seção 2 |
| **`@tanstack/react-query`** 5.108 | estado do servidor: cache, deduplicação, cancelamento, repetição, atualização otimista | **Não agora** (seção 5): o quadro tem estado próprio e o domínio devolve `Result`; reavaliar se surgirem mais entidades do servidor |
| **React Compiler** 1.0.0 | memoização automática | **Avaliar depois da refatoração.** Não substitui o estado perto de quem o usa nem o modal único; pode dispensar `memo` manual |
| `web-vitals` 6.2 | medir LCP, INP e CLS de quem usa | opcional: alimentar o log **local** (seção 8); nunca enviar a terceiro sem decisão ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)) |
| `rollup-plugin-visualizer` 7.3 | ver o que pesa no pacote | **Adotar**, só como ferramenta de análise sob demanda (seção 6) |
| `size-limit` 14.3 | impor o orçamento de pacote | descartada: um script de poucas linhas lê o tamanho dos arquivos do build e dispensa a dependência |

---

## 1. Sem Renderização Desnecessária

Nunca faça o quadro inteiro renderizar de novo porque uma peça mudou. O estado
vive **perto de quem o usa**, e as listas têm **fronteira de `memo`** com props
estáveis.

```tsx
// CORRETO — um cartão memoizado: só renderiza de novo quando a SUA cena muda
// presentation/scene/card/SceneCard.tsx
export const SceneCard = memo(({ scene, onOpen }: SceneCardProps) => { /* … */ });

// CORRETO — um único modal na tela, aberto pelo id da cena escolhida
// presentation/scene/detail/SceneDetailModal.tsx (montado uma vez, em Board)

// ERRADO — o código inicial: cada cena monta o PRÓPRIO modal, e passa uma função nova a cada render
{state.scenes.filter((s) => s.step === step).map((scene) => (
  <Scene key={scene.id} {...scene} onUpdate={handleSceneUpdate} />   // `Scene` renderiza um <Modal> dentro de si
))}
```

### Regras específicas de React

1. **Um modal por tela, não por item.** Montar `N` modais para abrir um é
   trabalho (e DOM e estado) que ninguém pediu. Medido: com 100 cenas, 100 modais
   renderizados; com 1000, 1000.
2. **Callback estável para peça memoizada.** `useCallback` — ou, melhor, passar
   **o id e um callback único** — para que o `memo` do filho de fato funcione. Uma
   função criada no JSX derrota o `memo`.
3. **Estado derivado se calcula uma vez**, no lugar certo (`groupScenesByStep`,
   uma passada), e não por coluna a cada render: o código inicial filtrava o
   array **duas vezes por coluna** (uma para a contagem, outra para as cenas), ou
   seja, **10 passadas** a cada render.
4. **Ninguém assina o que não usa.** O código inicial lê `active` de
   `useDraggable` em **toda** cena: cada cena passa a depender do estado do
   arrastar. Peça só assina o que precisa.
5. **Sem trabalho inútil dentro de `useMemo`.** O `heavyComputation` do código
   inicial é um `trim()`: custo de memoização maior que o do cálculo. A limpeza
   do texto acontece **uma vez**, na leitura
   ([`VALORES.md`](../codigo/VALORES.md#4-texto-não-vazio-e-normalizado-na-borda)).

**Como a renderização desnecessária escapa do código (regra de revisão):**

| Sinal | O que verificar |
|---|---|
| Função ou objeto literal passado como prop a uma peça de lista | a identidade muda a cada render e derrota o `memo` |
| Estado no componente de página que só uma peça abaixo usa | desça o estado para quem o usa |
| Peça de lista sem `memo` | uma mudança no pai renderiza a lista inteira |
| Componente que monta algo pesado (um diálogo) por item | uma instância para a tela inteira |
| "Só umas dezenas de itens" como justificativa | dezenas hoje, milhares no próximo import — o padrão é o alvo, não o volume atual |

### Guarda mecânica contra regressão

O `React.Profiler` e um contador **sem dependência extra** fixam o número de
renderizações, de modo que reintroduzir o defeito falha a suíte
([`TESTES.md`](TESTES.md), teste `boardRenders`):

```tsx
// tests/presentation/board/boardRenders.test.tsx — esboço; validar ao implementar
it('deve renderizar no máximo duas cenas quando uma cena é editada', async () => {
  // Preparar — quadro com 100 cenas; um contador de renderização por cartão
  const renders = renderBoardCountingCards(aBoardWith(100));

  // Agir
  await editTitleOfFirstScene('Editada');

  // Verificar — a que mudou (e, no máximo, uma vizinha), e nunca o quadro inteiro
  expect(renders.sinceLastReset()).toBeLessThanOrEqual(2);
});
```

**Por quê:** renderização desnecessária é o defeito de performance mais caro e
menos visível — não aparece com 10 cenas de teste; aparece quando o quadro cresce,
como lentidão generalizada de que ninguém lembra o motivo. **No código inicial,
o custo de uma edição cresce em linha reta com o tamanho do quadro.**

---

## 2. Listas Limitadas

Nenhuma lista é **buscada** nem **renderizada** sem limite — nem "temporária",
nem "interna", nem "de teste". Há duas fronteiras, e cada uma tem sua regra.

### Buscar: paginação por coluna

O código inicial pede `GET /scenes`: **a tabela inteira**, de uma vez. Hoje são
23.394 bytes (100 cenas); o custo cresce em linha reta com a base. O
`json-server` do projeto oferece, **sem biblioteca**, o necessário para limitar
— e isto foi verificado:

| Recurso | Comportamento verificado |
|---|---|
| `?step=1` | só as cenas daquela etapa (a coluna) |
| `_page` e `_limit` | uma página; a resposta traz `X-Total-Count` (o total) e `Link` com `first`/`next`/`last` |
| `Access-Control-Expose-Headers` | expõe `X-Total-Count` e `Link` ao navegador |
| `_fields` (escolher campos) | **não suportado**: devolve o registro inteiro |

A regra: **cada coluna busca a sua própria página**
(`/scenes?step=N&_page=1&_limit=…`), com **teto fixo** documentado no contrato
([`API.md`](API.md)) e um "carregar mais" que pede a página seguinte. O total
(`X-Total-Count`) alimenta o contador da coluna **sem** carregar os itens.

### Renderizar: janelamento só quando a medição pedir

Limitar a busca não limita o DOM: uma coluna com mil cenas ainda renderiza mil
cartões. A ordem de resposta é:

1. **Primeiro, a correção estrutural** (seção 1): modal único, `memo`, agrupar uma
   vez. Ela tira o custo **por edição** de linear para constante.
2. **Depois, a paginação por coluna**: o DOM de cada coluna passa a ser limitado
   pelo teto da página.
3. **Só então, se a medição ainda estourar o orçamento (seção 8), virtualizar** —
   renderizar só os cartões visíveis. A candidata preferida é
   `@tanstack/react-virtual`.

> **Risco declarado da virtualização com o arrastar.** Um cartão fora da janela
> **não existe no DOM**, então não pode ser alvo de uma soltura, e a
> reordenação dentro da coluna (outra funcionalidade pedida) precisa conhecer
> todos os itens. É por isso que a virtualização é a **última** etapa, e não a
> primeira: ela interage com o `dnd-kit`, e a decisão de adotá-la só acontece com
> o número que a justifique e com um teste da jornada de arrastar.

```ts
// CORRETO — a página é pedida ao servidor (por coluna), e o total vem no cabeçalho
// infrastructure/scene/httpSceneFetcher.ts → GET /scenes?step=1&_page=1&_limit=20 → X-Total-Count

// ERRADO — o código inicial: tudo do servidor para a memória, sem limite
const response = await fetch(`${import.meta.env.VITE_API_URL}/scenes`);

// ERRADO — paginação de fachada: o servidor devolveu tudo, a tela só escondeu
scenes.slice(inicio, inicio + tamanho);
```

**Regras:**

- **O teto de página é contrato**, e não preferência da tela: está em
  [`API.md`](API.md), com ordenação determinística (por posição e, no empate, por
  id).
- **A paginação é aplicada no servidor, não na memória.**
  `todas.slice(…)` é paginação fingida.
- **Nunca construir a consulta a partir de texto do usuário sem leitura**: o
  parâmetro de ordenação é de um conjunto fechado.
- **Contar custa uma resposta a mais** só se o total não vier no cabeçalho; aqui
  ele vem (`X-Total-Count`), então o contador da coluna é **grátis**.

**Por quê:** coleção ilimitada é a única rota para travar a tela com uma carga —
memória cheia, DOM gigante e rede ocupada por dados que a pessoa não ia ver.

---

## 3. Payload Enxuto: Só o Que a Tela Usa

Carregue e guarde somente os campos que a interface vai usar. Dado carregado é
rede, memória do navegador e trabalho de renderização que ninguém pediu.

**Como o `json-server` não permite escolher campos** (`_fields` não existe), a
projeção é feita **na borda de entrada**: a função de leitura da resposta
(`sceneFromJson`) **descarta o que a tela não usa** e devolve só o tipo do
domínio ([`VALIDACAO.md`](VALIDACAO.md#9-nunca-confie-no-que-veio-de-fora)).

```ts
// CORRETO — a borda lê só o que o domínio conhece; `columnId` e `version` não entram no estado
// infrastructure/scene/sceneFromJson.ts → Result<Scene, MalformedResponse>

// ERRADO — o código inicial: o objeto cru do servidor circula pela tela inteira,
// com campos que ninguém usa (e que divergem: `columnId` está errado em 95 de 100 cenas)
const scenes = (await response.json()) as Scene[];
```

**Regras:**

- **O estado do quadro guarda o tipo do domínio**, nunca a resposta crua.
- **Dado calculado não é guardado**: a contagem por coluna vem do total
  (`X-Total-Count`) ou de uma derivação, e não de uma cópia mantida à mão.
- **Cada cartão recebe só o que desenha** (a cena, ou apenas o que ela mostra),
  de modo que uma mudança em campo que ele não mostra não o renderize de novo.
- **A projeção e a paginação andam juntas** — projetar depois de carregar tudo é
  a paginação fingida da seção 2 com traje de otimização.

**Por quê:** carregar o objeto inteiro paga três vezes — rede, memória e
renderização — e nenhuma das três foi pedida pela pessoa.

---

## 4. Estruturas de Busca

Toda consulta repetida sobre uma lista usa a **estrutura certa**, calculada uma
vez, em vez de varrer a lista a cada uso.

```ts
// CORRETO — agrupar uma vez, e consultar por id em tempo constante
// domain/board/groupScenesByStep.ts → uma passada, uma tabela por etapa
// domain/board/indexScenesById.ts   → ReadonlyMap<SceneId, Scene>

// ERRADO — o código inicial: `filter` a cada render, duas vezes por coluna
const count = state.scenes.filter((s) => s.step === step).length;
const items = state.scenes.filter((scene) => scene.step === step);
```

**Regras:**

- **Agrupar uma vez, não por coluna.** `groupScenesByStep` percorre a lista
  **uma** vez; as 5 colunas leem a tabela pronta.
- **Procurar por id é consulta de `Map`**, e não `find` dentro de um laço (que
  vira `N × M`).
- **Atualizar uma cena não varre a lista inteira** quando o estado é grande: se a
  medição mostrar o `map` do reducer como gargalo, o estado é normalizado
  (`Map` por id mais a ordem de cada coluna). Antes disso é custo desprezível
  frente à renderização.
- **A ordem é dado**, e não ordenação refeita a cada render: a posição vem
  guardada ([`VALORES.md`](../codigo/VALORES.md#2-unidades-do-domínio)).
- **O resultado de uma derivação cara é memoizado no lugar onde nasce**
  (`useMemo` com dependências corretas), e não recalculado por filho.

**Por quê:** a diferença entre `N` consultas lineares e uma passada é a de
milhares de operações contra uma — é o caso mais frequente de "ficou lento do
nada": o volume cresceu, a consulta continuou a mesma. Mas a escala conta: com
100 cenas a varredura é barata, e quem escolhe o que otimizar primeiro é a
medição ([seção 8](#8-medir-antes-de-otimizar)), não a regra.

---

## 5. Cache de Dados no Cliente — Recusado de Propósito

Cache de dados do servidor costuma valer para conteúdo frequente e estável, com
invalidação por evento. Este projeto **não cacheia dados da API no cliente**, e
isso é decisão, não omissão — registrada em
[`DECISOES.md`](../fundamentos/DECISOES.md):

| O que costuma ser cacheado | Por que aqui não |
|---|---|
| Dado que muda raramente | A cena muda **a cada movimentação, edição e reordenação**, e por várias pessoas |
| Dado exibido sem risco de ficar velho | Um quadro velho mostra uma etapa que já não é a real; a gravação em cima dele **conflita** (`409`) ou falha (`404`) |
| Leitura repetida | Cada carga reflete o estado atual; o que a tela guarda é o **estado do quadro**, e não uma cópia reutilizável |

**Por quê a tela nunca mostra como atual um dado que pode estar velho:** é a regra
do README para falhas de gravação (a tela não mostra como salvo o que não foi), e
um cache seria a mesma classe de erro por outro caminho.

**Consequências práticas (a regra vira proibição):**

- **Nenhum cache de dados do servidor na aplicação**: nenhuma cópia em
  `localStorage` ou `sessionStorage`, nenhum `Map` de módulo guardando cenas,
  nenhuma biblioteca de cache de servidor (`@tanstack/react-query` está avaliada e
  **não adotada agora**: o quadro tem estado próprio e as gravações devolvem
  `Result`; reavaliar se surgirem mais entidades do servidor).
- **A API já se declara não cacheável**: responde com `Cache-Control: no-cache`
  e `ETag`. O navegador **revalida** (`304`) a cada carga, o que é barato e
  correto. Nenhuma camada nossa muda isso.
- **Memoização de renderização não é cache de dados.** `memo` e `useMemo` evitam
  recalcular **a partir do que já está na tela**; não guardam dado do servidor
  para reutilizar depois.
- **Os arquivos do próprio aplicativo** (JavaScript, CSS) **são** cacheados — com
  nome contendo *hash*, de modo que a versão nova tem URL nova (seção 6 e 10).

> **Se um dia houver dado público e estável** (por exemplo, a lista de etapas,
> hoje constante do domínio), cache passa a ser permitido **para aquele recurso**
> — invalidação por evento, TTL só como rede de segurança —, nunca para cenas.

---

## 6. Pacote: Peso do JavaScript Entregue

O que o navegador baixa e executa antes de mostrar o quadro é desempenho. O
tamanho do pacote tem **orçamento**, e a dependência nova paga o seu peso.

**Linha de base do código inicial** (`vite build`, medido):

| Arquivo | Tamanho | gzip |
|---|---|---|
| JavaScript principal | 399,46 kB | 128,96 kB |
| `vendor` | 11,87 kB | 4,24 kB |
| CSS | 20,66 kB | 4,61 kB |

**Regras:**

- **A linha de base é recalculada depois de subir a toolchain**
  ([`BUILD.md`](BUILD.md#6-toolchain-fixada)): **verificado**, o **mesmo código**
  passou de 128,96 kB para **144,04 kB** (gzip) só com Vite 8, React 19.3 e
  `react-router-dom` 7.18 (+11,7%; a causa não foi isolada). O orçamento mede
  **contra a linha de base do conjunto atual**, e não contra a do código inicial.
- **Orçamento: a soma do gzip do JavaScript não passa de ~10% acima da linha de
  base sem justificativa no PR.** É uma **meta de partida**, e não uma medição:
  ela se ajusta com o primeiro build da estrutura nova. Quem a impõe é um
  script curto, que lê o tamanho dos arquivos do build (`zlib.gzipSync`) e falha
  acima do orçamento — **sem dependência extra**.
- **Dependência nova mostra o peso que acrescenta** na descrição do PR
  (antes e depois do `vite build`). É o critério 5 de
  [Como Se Decide Uma Biblioteca](#como-se-decide-uma-biblioteca).
- **Importar só o que se usa**: ícones por nome (`import { PlayIcon } from
  'lucide-react'`), nunca o pacote inteiro; sem biblioteca de utilitários
  importada por inteiro para usar uma função.
- **Dividir por rota quando houver mais de uma.** Hoje há uma só (`/`); quando
  surgirem outras, cada uma é carregada sob demanda (`React.lazy` com
  `import()`), tratado na composição, sem `export default` na peça
  ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#1-um-export-por-arquivo)).
- **O que pesa se descobre olhando**: `rollup-plugin-visualizer` gera o mapa do
  pacote **sob demanda**, como ferramenta de análise, e **não** entra no build
  normal.
- **Nada de dependência que o `tree-shaking` não consegue reduzir** quando há
  alternativa de função nativa (formatar data com `Intl`, e não com uma
  biblioteca inteira).
- **Nomes com *hash*** (padrão do Vite): o arquivo novo tem URL nova, então o
  navegador pode guardar o antigo por muito tempo sem risco de servir o velho.

**Por quê:** cada kilobyte de JavaScript é baixado, analisado e executado em
**todo** carregamento, em todo aparelho — inclusive nos mais lentos. Pacote
inchado não aparece com a rede do desenvolvedor.

---

## 7. Trabalho Curto na Thread Principal e I/O Que Não Bloqueia

O navegador tem **uma thread** para JavaScript, renderização e eventos. Trabalho
longo nela trava a tela. O análogo de "transação curta" é: **o manipulador de
evento e a renderização fazem o mínimo**, e o resto é assíncrono e cancelável.

**Regras:**

- **A renderização é pura e barata.** Nenhum cálculo caro, nenhuma busca, nenhum
  `localStorage` síncrono dentro do corpo do componente; o que for derivado se
  calcula uma vez e se memoiza (seções 1 e 4).
- **Manipulador de evento curto.** Um arrastar dispara muitos eventos por segundo;
  o que roda a cada um deles não pode renderizar o quadro inteiro (seção 1,
  regra 4).
- **Requisições independentes saem juntas.** O carregamento das produções e das
  cenas não depende um do outro: `Promise.all`, e não uma depois da outra
  (*waterfall*).
- **Toda requisição é cancelável.** Uma resposta que chega depois de a tela
  desmontar, ou depois de uma mais nova, é **descartada**, e a requisição é
  abortada com `AbortController`
  ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)). Trabalhar para uma resposta
  que ninguém mais vai ver é desperdício, e um estado atualizado depois do
  desmonte é defeito.
- **Resposta rápida percebida**: a atualização **otimista** (a tela reage na hora
  e desfaz se o servidor recusar) melhora o desempenho **percebido**, mas só vale
  com **rollback** garantido e com a falha visível
  ([`ERROS.md`](ERROS.md#5-a-interface-traduz-o-erro-para-a-tela)). A regra do
  README — não mostrar como salvo o que não foi — prevalece, e a decisão por
  atualização otimista ou por confirmação está em
  [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md).
- **Nada de trabalho síncrono longo em `useEffect` sem limpeza.** Todo efeito que
  abre algo (requisição, ouvinte, temporizador) o desfaz ao desmontar.
- **Trabalho realmente pesado sai da thread** (Web Worker) — hoje **não há** nenhum
  e a regra só vale se aparecer.

**Por quê:** a pessoa percebe o quadro travado, e não o JavaScript lento — e o
mesmo código que parece instantâneo com 100 cenas trava com 1000. A thread única
é a razão de a regra ser "curto", e não "rápido".

---

## 8. Medir Antes de Otimizar

Toda otimização de performance nasce de **medição**, não de sensação. Antes de
reescrever um caminho quente: meça, registre o número, otimize, meça de novo — e
o ganho (ou a ausência dele) fica registrado no PR.

**O primeiro número a capturar é o do código inicial, antes de mexer em
qualquer código.** Depois da refatoração ele não se reconstrói pela árvore,
porque o código antigo sai dela. Aqui ele foi capturado antes, e o roteiro para
repetir está em
[`docs/medicoes/01-baseline-renderizacoes.md`](../../medicoes/01-baseline-renderizacoes.md).

### Linha de base do código inicial — medida

Medida antes de qualquer correção funcional, no código inicial já compilável,
com cenas geradas em código, no **build de desenvolvimento** do React, com
`jsdom` e `React.Profiler`, em **5 execuções** (100 cenas) e **3** (500 e 1000).
As **contagens** são idênticas em todas as execuções; os **tempos** são a
mediana. Ambiente completo no arquivo de medição.

**Montar o quadro:**

| Cenas | `Scene` renderizados | `Modal` renderizados | Nós de DOM | Tempo de renderização (ms) |
|---|---|---|---|---|
| 100 | 100 | 100 | 544 | 19,5 (15,8 a 96,3) |
| 500 | 500 | 500 | 2.544 | 89,3 (76,3 a 108,5) |
| 1000 | 1000 | 1000 | 5.044 | 150,9 (146,1 a 156,6) |

**Editar UMA cena (abrir, mudar o título, salvar):**

| Cenas | `Scene` renderizados | `Modal` renderizados | Tempo de renderização (ms) |
|---|---|---|---|
| 100 | **100** | **100** | 12,0 (11,5 a 28,8) |
| 500 | **500** | **500** | 50,3 (49,5 a 51,3) |
| 1000 | **1000** | **1000** | 104,8 (104,7 a 129,0) |

**Outros números:**

| O que | Valor |
|---|---|
| JavaScript principal (gzip) | 128,96 kB |
| `GET /scenes`, 100 cenas | 23.394 bytes (3.035 com gzip) |
| Uma coluna (`?step=1`) | 4.748 bytes |

**O que isto quer dizer:**

- **Mudar uma cena renderiza todas as cenas e todos os modais**, e o custo é
  **linear** no tamanho do quadro: 12 ms, 50 ms e 105 ms para 100, 500 e 1000
  cenas. É o defeito central do código inicial.
- **Há um `Modal` por cena**, e o DOM cresce **5 nós por cena**
  (`5 × cenas + 44`).
- **Vale o relativo, não o absoluto.** O `jsdom` não tem layout nem pintura, e o
  build é o de desenvolvimento: os milissegundos **não** são os de um navegador.
  O que se compara depois são as **contagens** (exatas) e a razão entre os
  tempos.
- **O que isto não mede:** o custo de **arrastar** (o `jsdom` não tem geometria) e
  o tempo real de pintura. Para o arrastar, a medição é manual, no painel
  Performance do navegador, e entra na descrição do PR; é a **hipótese** a
  confirmar de que `active` em cada cena faz todas renderizarem ao iniciar o
  arrastar.

### Orçamento de desempenho (metas, não medições)

Metas de partida derivadas da linha de base. Ajustam-se com a primeira medição da
estrutura nova, e o ajuste vai no PR:

| Medida | Linha de base | Meta |
|---|---|---|
| `Scene` renderizados ao editar **uma** cena | `N` (todas) | **≤ 2**, qualquer que seja `N` |
| `Modal` montados | `N` | **1** |
| `Scene` renderizados ao montar `N` cenas | `N` | `N` (cada uma uma vez; sem renderização repetida) |
| Nós de DOM por cena | 5 | ≤ 5 |
| JavaScript principal (gzip) | 128,96 kB | ≤ 10% acima |
| Itens buscados na carga inicial | todos | uma página por coluna |

### Como medir

- **Renderizações**: `React.Profiler` e contadores (sem dependência), no teste
  `boardRenders` ([`TESTES.md`](TESTES.md)). Contagem é exata e determinística, e
  por isso é o que **vira teste**.
- **Tempos de renderização**: o `Profiler`, em vários cenários e com
  **repetições** (mediana), no mesmo roteiro da medição 01.
- **No navegador**: o painel Performance (gravar o arrastar e a edição) —
  **manual**, registrado no PR.
- **De quem usa** (opcional): `web-vitals` alimentando o log **local**, nunca
  enviado a terceiro sem decisão registrada.

**Regras:**

- **Duração é medida com relógio monotônico**: `performance.now()`, nunca a
  diferença de `Date.now()`/`new Date()` — o relógio de parede pode andar para
  trás e a duração vira negativa sem erro
  ([`VALORES.md`](../codigo/VALORES.md#5-relógio--dois-propósitos-dois-relógios)).
- **Mais de uma medição.** A primeira renderização paga o custo de carregar o
  módulo; registre a **mediana** de várias execuções, e informe a faixa.
- **O dado de medição é construído no teste.** Um gerador programático cria as
  cenas (`aBoardWith(1000)`), nunca carregadas de arquivo, e **não entra no
  aplicativo**.
- **O número medido vai no PR, com o contexto honesto.** "De 105 para 6 ms ao
  editar uma cena com 1000 cenas, mediana de 3 execuções, `jsdom` em build de
  desenvolvimento" é revisável — e a nota "o ganho **relativo** vale, o absoluto
  não" também.
- **Sem otimização prematura fora do caminho quente.** Abstração, uma função por
  arquivo e `Result<T, E>` têm custo desprezível frente à renderização e à rede —
  não se troca legibilidade por micro-ganho em código que executa uma vez por
  ação. O custo está nas renderizações repetidas e no volume de dados (seções 1 a
  3), não nos objetos.
- **Regressão de performance é regressão.** Onde um número já quebrou uma vez, ele
  vira teste com tolerância (como o de renderizações da seção 1) — número que
  ninguém mede volta sem aviso.

**Por quê:** otimizar sem medir paga o custo da mudança (complexidade, código
menos legível, risco de defeito) por um ganho que ninguém confirma existir —
frequentemente em código que não era o gargalo. Aqui o gargalo é o trabalho
repetido de renderização.

---

## 9. Timeouts e Limites

Toda fronteira de I/O tem **timeout explícito e limite de tamanho** declarados —
o padrão da ferramenta não é aceito por omissão. **`fetch` não tem timeout**:
sem um, uma requisição pendurada espera para sempre.

| Fronteira | Limite | Onde se decide |
|---|---|---|
| Requisição HTTP | `AbortSignal.timeout(ms)` em **toda** chamada | `infrastructure/http/httpClient.ts` |
| Cancelamento por quem pediu | `AbortController` (a tela desmonta, ou nasce um pedido mais novo) | caso de uso e hook |
| Página buscada (`_limit`) | teto fixo no contrato | [`API.md`](API.md) |
| Tamanho de cada campo de texto | `maxLength` vindo da constante do domínio | [`VALIDACAO.md`](VALIDACAO.md#5-regras-de-entrada-dos-campos) |
| Tamanho da resposta aceita | a leitura recusa o que excede o esperado | `*FromJson` |
| Repetição automática | **nenhuma** para escrita; só para leitura, com limite e espera crescente | caso de uso |

```ts
// infrastructure/http/REQUEST_TIMEOUT_MS.ts — ponto de partida; decidir com medição (seção 8)
/**
 * Tempo máximo de uma requisição, em milissegundos.
 *
 * @remarks
 * 10 s: o servidor do desafio responde em milissegundos, então esperar mais é
 * sinal de que algo travou. Ponto de partida, não medição.
 */
export const REQUEST_TIMEOUT_MS = 10_000;
```

O estouro do tempo é **erro tratado**, não exceção crua: `AbortSignal.timeout`
rejeita com um `TimeoutError` (verificado, inclusive no ambiente de teste), que o
adaptador converte em `NetworkFailure` da categoria `integration` — com a mensagem
"tentar de novo" ([`ERROS.md`](ERROS.md#3-proibição-de-captura-genérica--e-as-duas-portas-de-conversão)).
Um `AbortError` (cancelamento de propósito) **não** é falha
([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md)).

**Regras:**

- **Timeout é configurado, não herdado.** Herdar o infinito do `fetch` mantém a
  requisição pendurada segurando a tela em "carregando".
- **Timeout vira erro tratado, nunca exceção crua** — jamais uma tela em branco
  ou um `unhandledrejection`.
- **Limite é validado antes de processar**: a leitura da resposta recusa o que
  excede, antes de o estado ser atualizado.
- **Escrita nunca é repetida automaticamente**: repetir um `PATCH` que talvez tenha
  chegado ao servidor pode aplicar a mudança duas vezes. Quem decide repetir é a
  pessoa ("tentar de novo").

**Por quê:** sem timeout, a falha lenta é pior que a falha rápida: a tela fica
em "carregando" para sempre, sem mensagem, e a pessoa não tem como agir.

---

## 10. Compressão e Payload Enxuto

O que viaja na rede é o mínimo compatível com o contrato, e sai **comprimido**.

- **A API já comprime**: verificado que `GET /scenes` com `Accept-Encoding: gzip`
  devolve 3.035 bytes, contra 23.394 sem compressão.
- **O aplicativo é servido comprimido pelo host** (gzip ou Brotli), uma vez, na
  configuração do servidor que o entrega — nunca por componente. O build gera os
  arquivos; a compressão é do destino de implantação
  ([`CICD.md`](CICD.md)).
- **Os arquivos com *hash* podem ser guardados por muito tempo**; o `index.html`
  **não** (ele aponta para os arquivos com o *hash* atual). Cabeçalhos de cache
  por tipo de arquivo são parte do contrato de implantação.
- **JSON sem enfeite**: o corpo de gravação leva **só** os campos que mudam ou os
  conhecidos (`sceneToJson`), e nunca o objeto inteiro do estado.
- **Projeção é a primeira compressão.** Antes de comprimir, o payload precisa ser
  pequeno (seção 3) — compressão nenhuma conserta payload inchado.

**Por quê:** a resposta típica é texto (JSON) — a compressão tira a maior parte do
tráfego sem mudar o contrato. O ganho maior, porém, vem de não enviar nem guardar
o que ninguém pediu (seção 3).

---

## 11. Mídia — Não se Aplica

O projeto **não recebe nem serve imagens, áudio ou vídeo**: os ícones são SVG
inline (`lucide-react`), então otimizar imagem, formato moderno, carregamento
preguiçoso de mídia e *placeholders* não se aplicam.

Se mídia aparecer: dimensões declaradas (para não deslocar o layout), formato
moderno, carregamento sob demanda e cache longo com URL imutável — e esta seção
é reescrita no mesmo PR.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Editar uma cena renderizando o quadro inteiro (o código inicial) | estado perto de quem o usa; `memo` no cartão; props estáveis (seção 1) |
| Um `Modal` montado por item | um modal por tela, aberto pelo id (seção 1) |
| Função ou objeto literal como prop de uma peça de lista | callback estável; passar o id (seção 1) |
| `filter` por coluna a cada render | agrupar uma vez (seções 1 e 4) |
| Assinar o estado do arrastar em todo cartão | cada peça assina só o que usa (seção 1) |
| `useMemo` em volta de um `trim()` | normalizar uma vez, na borda (seção 1) |
| `GET /scenes` sem limite | página por coluna, com teto no contrato (seção 2) |
| Paginação de fachada: buscar tudo e `slice` | `_page`/`_limit` no servidor (seção 2) |
| Virtualizar antes de corrigir a estrutura e medir | estrutura → paginação → só então virtualizar (seção 2) |
| Guardar a resposta crua do servidor no estado | `sceneFromJson` projeta o tipo do domínio (seção 3) |
| `find` dentro de laço; ordenar a cada render | `Map` por id; posição guardada (seção 4) |
| Cache de cenas em `localStorage` ou em `Map` de módulo | nenhum cache de dados do servidor (seção 5) |
| Mostrar dado em cache como se fosse o atual | carga fresca, com revalidação da API (seção 5) |
| Importar o pacote de ícones inteiro | importar por nome (seção 6) |
| Dependência nova sem o peso no PR | antes e depois do `vite build` (seção 6) |
| Requisições independentes em sequência | `Promise.all` (seção 7) |
| Resposta velha sobrescrevendo a nova; estado atualizado após desmontar | cancelar com `AbortController` e descartar (seção 7) |
| Efeito sem limpeza | desfazer ao desmontar (seção 7) |
| Otimizar por sensação, sem medir | medir antes (inclusive o código inicial), medir depois, registrar no PR (seção 8) |
| Duração medida com `Date.now()` | `performance.now()` |
| Gerador de dados de medição dentro do aplicativo | gerador programático em `tests/` |
| `fetch` sem timeout | `AbortSignal.timeout` em toda chamada (seção 9) |
| Repetir escrita automaticamente | só a pessoa repete (seção 9) |
| Compressão ou cache por componente | no servidor que entrega o aplicativo (seção 10) |
| Adotar biblioteca "porque é popular" | critérios e registro em `DECISOES.md` (início) |

---

## Checklist

Antes de abrir um PR que mexe em renderização, listas, dados ou dependências:

- [ ] Editar uma cena renderiza só a que mudou (`boardRenders` passa)?
- [ ] Há um único modal na tela, e nenhuma função/objeto literal passado a peça memoizada?
- [ ] O agrupamento e a busca por id são calculados uma vez, e não por coluna ou por uso?
- [ ] Toda lista buscada tem página e teto no contrato, aplicada no servidor?
- [ ] O estado guarda o tipo do domínio (projeção na borda), e não a resposta crua?
- [ ] Nenhum dado do servidor foi cacheado no cliente, e a tela não mostra como atual um dado que pode estar velho?
- [ ] Se adicionei dependência: o peso (antes/depois), o critério de adoção e o registro em `DECISOES.md` estão no PR?
- [ ] O orçamento de pacote (gzip) continua dentro da meta?
- [ ] Requisições independentes saem juntas, são canceláveis, e a resposta velha é descartada?
- [ ] Todo efeito desfaz o que abriu ao desmontar?
- [ ] Toda requisição tem timeout explícito, e o estouro vira erro tratado?
- [ ] Se otimizei algo: medi antes (inclusive o código inicial), medi depois, e os números estão no PR com o contexto (jsdom, build de desenvolvimento, mediana)?
- [ ] A medição do arrastar, no navegador, está no PR quando o arrastar mudou?
- [ ] Este documento descreve o estado atual (não o de quando nasceu)?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Corrigir a estrutura (modal único, `memo`, agrupar uma vez) **antes** de qualquer biblioteca de desempenho | virtualizar de imediato | o defeito medido é renderização repetida, e a virtualização interage com o arrastar |
| Paginar **por coluna** com `step`, `_page` e `_limit` | `GET /scenes` sem limite | o servidor oferece, sem biblioteca, e o `X-Total-Count` dá o contador de graça |
| Virtualizar só se a medição pedir; candidata `@tanstack/react-virtual` | `react-window`, `react-virtuoso` | sem marcação própria, combina com Tailwind; risco com o arrastar declarado |
| Não adotar `@tanstack/react-query` agora | cache e repetição automáticos | o quadro tem estado próprio e o domínio devolve `Result`; reavaliar com mais entidades do servidor |
| Sem cache de dados do servidor no cliente | cache com TTL/`localStorage` | dado velho é dado errado; a API já revalida (`no-cache` + `ETag`) |
| Avaliar o React Compiler depois da refatoração | adotar já | não substitui o estado perto de quem o usa nem o modal único |
| `rollup-plugin-visualizer` só sob demanda, e script próprio para o orçamento | `size-limit` | o script dispensa a dependência; o visualizador só analisa |
| `AbortSignal.timeout` em toda requisição; escrita nunca repetida sozinha | `fetch` sem timeout | `fetch` não tem timeout; repetir escrita pode aplicá-la duas vezes |
| Orçamento de desempenho por **contagem** de renderizações, medida no `jsdom` | só tempos de relógio | contagem é exata e determinística; tempo do `jsdom` não é o do navegador |
| Medir o código inicial **antes** de refatorar e registrar em `docs/medicoes/` | medir só depois | depois, o código antigo não existe mais para comparar |

---

**[Estrutura →](../fundamentos/ESTRUTURA.md)**
