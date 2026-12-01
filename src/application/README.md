# application

Camada de aplicação: o que o sistema **faz** com as regras do domínio. Cada caso de uso junta peças do
domínio numa operação que a interface pede (mover uma cena, por exemplo), na ordem certa e parando no
primeiro passo que falha. **Depende só de `domain`**: não importa `infrastructure`, `presentation` nem
`composition`, nem React, nem o navegador, nem pacote nenhum. A regra é verificada por teste, não por
convenção: `dependencyRule` lê os `import` de cada arquivo e falha se aparecer qualquer coisa fora de
`domain` e da própria camada.

A camada **não decide regra de negócio** (isso é do domínio) e **não conhece como se fala com o
servidor** (isso é de um adaptador). Ela recebe as portas que precisa por parâmetro, numa fábrica, e
devolve a função pronta. Por isso um teste a exercita com uma implementação em memória da porta, sem
rede e sem preparar ambiente.

## Propósito

Dá à interface as operações do quadro, cada uma como uma função que devolve um `Result` e nunca lança.
Uma falha é o valor da promessa, e não uma exceção: quem chama é obrigado, pelo tipo, a tratar cada
caso.

- **`scene/moveScene`** — mover uma cena para onde foi solta, e gravar. É uma operação só para os dois
  gestos, porque os dois são a mesma escrita: soltar sobre outra etapa e soltar noutro lugar da mesma
  coluna mudam a `step` e a `position` da cena. O pedido (`MoveSceneCommand`) traz a cena e o alvo da
  soltura (`DropTarget`, do domínio), e o alvo sabe calcular o lugar. Os passos, nesta ordem: calcular o
  lugar, conferir com `placeScene` que o fluxo permite e gravar pela porta `ScenePlacementSaver`. O
  primeiro que falha encerra a operação, e **nada é gravado depois dele**: uma etapa pulada ou uma
  posição sem espaço nunca chegam ao servidor. A cena devolvida é a que o servidor confirmou, e é só a
  partir dela que o estado da interface deve mudar. `MoveSceneError` é a união das falhas possíveis:
  `InvalidTransition`, `NoRoomForPosition` e `InvalidPosition` (antes de gravar), e
  `SceneGatewayError` (`SceneNotFound`, `NetworkFailure`, `UnexpectedStatus` ou `MalformedResponse`,
  depois de tentar). Cada gesto cria um `ActionId` (pela porta `IdSource`), que vai à gravação e a
  todos os eventos do gesto, e o resultado é registrado **quando já é conhecido**, olhando-o sem
  alterá-lo: `scene.moved` (`info`) quando o servidor confirma, com o gesto, a cena e as etapas de
  origem e de destino; `scene.move_rejected` quando não aconteceu, com o gesto, a cena, o código do
  erro e a categoria, e no nível da categoria (`info` para uma regra, `warn` para uma cena que sumiu,
  `error` para uma falha do servidor). O evento nunca leva a mensagem do erro, o corpo da resposta nem
  a cena inteira. Cada evento é uma peça só, `sceneMoved` e `sceneMoveRejected`.

Na raiz, `UseCases` reúne os casos de uso numa só forma: é o que a composição entrega à interface, que
conhece os tipos e nunca a construção.

## Estrutura

Convenção aplicada em toda a camada: **uma pasta por operação, com tudo de um caso de uso junto**, e uma
peça por arquivo, com o nome do arquivo. Um caso de uso tem o tipo da função (`MoveScene`), as portas de
que precisa (`MoveSceneDeps`), o pedido (`MoveSceneCommand`), a união das falhas (`MoveSceneError`) e a
fábrica (`createMoveScene`), que recebe as portas e devolve a função pronta. Não há `index.ts`, nem
`export default`, e nenhum import sobe de pasta: usa-se `@/application/...` e `@/domain/...`. As
portas **não** moram aqui: o contrato é do domínio, e quem o implementa é a infraestrutura.

Saída real de `tree src/application --noreport`, com um comentário por arquivo. Regenere e cole aqui a
cada PR que mudar a árvore:

```text
src/application
├── README.md                                 # este arquivo
├── scene                                     # os casos de uso sobre cenas
│   └── moveScene                             # mover para outra etapa ou reordenar na coluna
│       ├── createMoveScene.ts                # a fábrica: recebe as portas, devolve a função pronta
│       ├── MoveSceneCommand.ts               # a cena e o alvo da soltura
│       ├── MoveSceneDeps.ts                  # as portas: gravar, registrar o log e gerar o ActionId
│       ├── MoveSceneError.ts                 # a união das falhas possíveis
│       ├── MoveScene.ts                      # o tipo da função do caso de uso
│       ├── sceneMoved.ts                     # o evento scene.moved: o servidor confirmou
│       └── sceneMoveRejected.ts              # o evento scene.move_rejected, no nível da categoria
└── UseCases.ts                               # os casos de uso já montados, que a apresentação recebe
```

## Exemplo de uso

```ts
// `saver`, `log` e `ids` são adaptadores das portas; a composição os escolhe uma vez só
const moveScene = createMoveScene({ saver, log, ids });

const result = await moveScene({
  scene,
  target: sceneDropTarget(column, sceneUnderPointer),
});

result.resolve(
  (confirmed) => show(confirmed),
  (error) => show(error.message),
);
```

Se a etapa de destino não é a atual nem a seguinte, o mesmo código devolve o `InvalidTransition`
(`SFL-REG-STP-001`) sem chamar o servidor. Se o servidor responde 404, devolve o `SceneNotFound`
(`SFL-NEN-SCN-001`), e a interface sabe que precisa recarregar o quadro.

## Dependências externas

Nenhuma. A camada usa só a linguagem e o `domain`. Não depende de React, do navegador, de `fetch` nem
de qualquer mecanismo de persistência: a rede entra por uma porta, e o adaptador que a implementa vive
na infraestrutura.

## Testes

Vitest, sem dependência nova. Os testes **não** moram aqui: ficam em `tests/application/`, espelhando
estes pacotes (`src/application/scene/moveScene/createMoveScene.ts` é testado por
`tests/application/scene/moveScene/createMoveScene.test.ts`). Cada um é um teste unitário puro. As
portas são trocadas por implementações em memória, em `tests/fakes/`.

### Executar

```bash
pnpm vitest run tests/application tests/architecture
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige que
toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.
Atualize-a a cada PR que mudar a árvore.

| Peça | Teste que a cobre |
|---|---|
| `createMoveScene` | `createMoveScene.test.ts` (avança para o fim da etapa seguinte, reordena na mesma etapa, devolve a cena como o servidor a confirmou, não altera a recebida; recusa pular e voltar etapa e a posição sem espaço **sem gravar nada**; devolve cada uma das quatro falhas do servidor; cria um `ActionId` por gesto e o entrega à gravação; registra um evento só por gesto, no nível certo, sem alterar o resultado) |
| `sceneMoved` | `sceneMoved.test.ts` (o evento `scene.moved` em `info`, com o gesto, a cena e as duas etapas, e só esses campos) |
| `sceneMoveRejected` | `sceneMoveRejected.test.ts` (o nível de cada uma das sete falhas, o código e a categoria, e sem a mensagem do erro nem o que ele guarda além do código) |
| Estrutura da camada | os testes de `tests/architecture`, que leem esta camada como as demais |

Peças sem teste próprio, só de tipos, que o compilador confere e que o caso de uso exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `MoveScene`, `MoveSceneCommand`, `MoveSceneDeps`, `MoveSceneError` | `createMoveScene.test.ts` | são formas de dados e o tipo da função, sem valor em execução |
| `UseCases` | `buildUseCases.test.ts`, em `tests/composition` | é a forma do que a composição monta, sem valor em execução |

Os fakes das portas (`scenePlacementSaverFake`, `logRecorderFake` e `idSourceFake`) ficam em
`tests/fakes/` e guardam o que receberam, para o teste comparar.

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #2 | Nasce a camada, com o caso de uso `moveScene`: mover uma cena para outra etapa e reordená-la na coluna são a mesma operação, e ela grava pela porta `ScenePlacementSaver`, do domínio. |
| #3 | O `moveScene` passa a receber também as portas `LogRecorder` e `IdSource`: cria um `ActionId` por gesto, entrega-o à gravação e registra o resultado quando ele é conhecido, com os eventos `scene.moved` e `scene.move_rejected`. |
| #6 | Acrescenta `UseCases`, o tipo dos casos de uso já montados (por ora só `moveScene`), que a apresentação receberá pronto e que a composição constrói. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/application/
```
