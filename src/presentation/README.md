# presentation

Camada de apresentação: **como** o quadro é mostrado, e nunca **o que** é permitido. Recebe os dados
já decididos e devolve eventos; a regra está no domínio, e o que o caso de uso faz está na aplicação.
Importa só `domain` e `application`, mais os pacotes de interface (React, `react-router-dom`,
`@headlessui/react`, `lucide-react`, `@dnd-kit` e os de estilo), e **nunca `infrastructure`**: quem
liga os casos de uso aos adaptadores é a composição. A regra é verificada por teste
(`dependencyRule`).

Nenhum componente chama `fetch`, lê `localStorage` ou decide uma regra. O que a tela precisa chega
por um hook de tela, que pega os casos de uso do contexto, e o componente só apresenta.

## Propósito

A **base** da apresentação são os primitivos de interface, a moldura da página, o contexto dos casos
de uso e o componente que mostra erro. Sobre ela está o **quadro só de leitura**: carrega as cenas de
cada etapa, mostra o carregando, o vazio e a falha de cada coluna, e pede mais páginas. Sobre ele está
o **arrastar**: soltar uma cena na etapa seguinte, ou noutro lugar da mesma coluna, a move e a grava.
E o **diálogo da cena**: abrir uma cena pelo título, editá-la, mudá-la para a etapa seguinte e criar
uma nova. E a **raiz**: a página do estúdio, com o `<h1>` do nome da produção escolhida, o roteador, o
limite de erro de renderização e a tela de quando a aplicação não sobe.

- **`ui`** — os primitivos de interface, sem regra de negócio. `cn` junta classes e resolve o conflito
  do Tailwind: a última vence. `Button` e `Input` são o `<button>` e o `<input>` nativos com a
  aparência do projeto; repassam os atributos nativos (`ComponentProps`), e `ref` é uma propriedade
  comum, sem `forwardRef`. O `Button` é `type="button"` quando ninguém diz o contrário, para não
  enviar um formulário sem querer, e a variação é uma união (`variant`, `size`), em `buttonVariants`.
  O `Input` mostra o erro por `aria-invalid`, que o leitor de tela também anuncia; o rótulo é de quem o
  usa. `Card` é uma caixa com borda, fundo e espaço, e o conteúdo é de quem a usa. `Dialog` envolve o
  diálogo da biblioteca, sem conteúdo do projeto: `role="dialog"`, `aria-modal`, o título como `h2` e
  como nome, o foco para dentro ao abrir e de volta a quem abriu ao fechar, e três caminhos para
  fechar (Esc, clique fora e o botão "Fechar", com nome). Fechado, não deixa nada na página. Toda cor
  sai de um token do tema, o foco é sempre visível e o que se move respeita `motion-reduce`.
- **`common`** — `ErrorMessages` é o único componente que mostra erro: uma lista de zero ou um
  parágrafo `role="alert"` por mensagem, e por isso sem condicional. Cada mensagem tem o seu `id`, para
  o campo ligá-la por `aria-describedby`.
- **`context`** — `UseCasesProvider` recebe os casos de uso já montados pela composição e os entrega à
  árvore; nunca os constrói. `useUseCases` os lê e, sem um provedor, falha na hora com a mensagem que
  diz o que falta (`failWithoutUseCases`): o contexto não tem valor padrão que funcione, e o teste de
  componente envolve a árvore num provedor com casos de uso falsos.
- **`layout`** — a moldura das páginas: `Header` (o marco `banner`, com o nome do produto, que não é
  um título, porque o `<h1>` da página é do conteúdo), `Sidebar` (a navegação principal, com nome e
  `aria-current="page"` no link atual; em tela estreita mostra só o ícone, e o texto segue como nome
  acessível) e `Layout`, que põe a rota atual em `<main>`. `mainNavigation` lista os destinos, e
  `layoutCopy` guarda os textos.

- **`board`** — o quadro, em três camadas que não se misturam. O **estado** (`board/state`) é do
  reducer, o único escritor: `BoardViewState` guarda o estado do quadro, que é do domínio, e o
  carregamento de cada coluna, que é só da tela. `ColumnLoad` é uma união (`idle`, `loading`,
  `failure` e `ready`, esta com as páginas que chegaram, o total do servidor e o que vem depois,
  `MoreScenes`), e nunca três booleanos. `BoardAction` tem dez ações: três famílias de três (pediu,
  chegou, falhou), que são a primeira página, que é a carga e a recarga, a seguinte, que é o
  "carregar mais", e o movimento de uma cena, e `sceneSaved`, a cena que o servidor confirmou
  depois de criada ou editada. `boardReducer` só despacha, por tabela (`boardTransitions`), e cada transição é uma
  função: a falha de uma coluna não mexe nas outras, a recarga troca as cenas da coluna, e a página
  seguinte se junta a elas sem duplicar. O **carregamento** é `loadColumnPage`, que pede uma página
  ao caso de uso e conta ao quadro que pediu, que chegou ou que falhou, com a mensagem do erro; o
  pedido superado por outro da mesma coluna não conta nada, porque o mais novo fala por ela. `useBoard`
  liga os dois: recebe a produção e as etapas dela, pede a primeira página de cada etapa ao montar,
  todas juntas, e devolve as colunas (`columnsOf`, com o nome que a produção deu a cada etapa) e os pedidos `reload` e `loadMore`, de identidade estável. A **tela**: `BoardScreen`
  liga o hook ao `Board`, que só renderiza uma região com nome e uma coluna por etapa. `BoardColumn`
  não tem estado próprio: o título é o nome da etapa (`h2`), o total só aparece quando o servidor o
  contou, e o conteúdo sai de uma tabela sobre o carregamento, com o esqueleto (`ColumnSkeleton`, no
  tamanho dos cartões e com `role="status"`), a falha (`ColumnFailure`, a mensagem como alerta e
  "Tentar de novo") ou as cenas (`ColumnScenes`). Uma coluna pronta e sem cenas diz que a etapa está
  vazia. O rodapé (`MoreFooter`) também sai de uma tabela: nada, "Carregar mais", a espera da
  página, ou a falha dela com "Tentar de novo", que não esconde as cenas que já chegaram.
- **`board/dnd` e o movimento** — o arrastar é uma peça nossa, atrás da qual a biblioteca
  (`@dnd-kit/core`) pode ser trocada. `BoardDnd` configura os sensores: o de mouse começa depois de
  andar `DRAG_DISTANCE_PX`, 5 px, sem espera, para quem já começa a mover a mão arrastar na hora; o
  de toque só começa depois de `DRAG_ACTIVATION_DELAY_MS`, 200 ms, e tolera `DRAG_TOLERANCE_PX`,
  5 px, para a rolagem não pegar a cena; e o de teclado,
  os anúncios em português para o leitor de tela (`announcementsFor`, com as instruções de
  `dragCopy`, que dizem a verdade: há teclado) e a sobreposição que acompanha a mão. Só diz ao
  `onDrop` qual cena foi solta sobre qual alvo. O alvo é uma coluna (`columnDropId`) ou outra cena, e
  `toDropTarget` o traduz no `DropTarget` do domínio. `moveIntentOf` diz o que soltar quer dizer: só
  é movimento quando a cena e o alvo existem, a cena não foi solta sobre ela mesma, há lugar para ela
  e a regra do fluxo permite, que é a mesma etapa ou a seguinte. O que a regra recusa nem chega a ser
  pedido ao servidor, e a cena volta ao lugar, sem alarme. `DraggableSceneCard` arrasta pela alça, um
  botão com nome ("Arrastar a cena X"), e não pelo cartão inteiro; é também alvo de soltura.
  `ColumnDropZone` é a coluna como alvo, e só destaca a borda quando há uma cena sobre ela.
  `dropScene` faz o movimento (`runMove`): a tela o mostra na hora, marcado como pendente (a cena fica
  mais apagada e diz "Gravando…"), e o caso de uso o grava. Se o servidor confirma, o pendente vira o
  que ele devolveu; se a gravação falha, o pendente sai, junto dos seguintes da mesma cena, a mensagem
  do erro vira o aviso, um alerta acima do quadro, e as colunas de origem e de destino são
  recarregadas. Só mover e reordenar são otimistas.
- **`scene/card`** — `SceneCard` mostra o título (`h3`, abaixo do `h2` da coluna), o episódio e, quando
  há, o local. O título é um `<button>` que abre a cena, de modo que Enter e Espaço fazem o que o
  clique faz, e é o único controle do cartão; a alça de arrastar é outra, de `DraggableSceneCard`.
- **`scene/form`** — o formulário da cena, para criar e editar. `ui/field` (`Field`) liga o rótulo, o
  controle e os erros por identificadores: o rótulo é um `<label>` associado, e o erro do campo fica
  ligado a ele por `aria-describedby` e `aria-invalid` e é anunciado como alerta. `SceneForm` usa
  `noValidate`, com as mensagens do projeto, e guarda só o que a pessoa digita, tudo como texto
  (`SceneFormValues`); quem aceita ou recusa é o domínio. Depois de um envio recusado, o foco vai ao
  primeiro campo inválido (`useFocusFirstInvalid`). A lista de etapas só aparece ao editar, e
  oferece a atual e a seguinte (`stepOptionsOf(steps, atual)`), vindas da lista de etapas da produção.
- **`scene/save`** — os envios do formulário, sem React. `saveNewScene` pede ao domínio que leia
  todos os campos (`readNewScene`) e, aceitos, cria a cena ao fim da primeira coluna. `saveSceneEdit`
  lê só os campos que a pessoa mudou (`changesInputOf`, `readSceneChanges`) e, aceitos, grava a
  edição e depois move a cena, se a etapa mudou (`updateThenMove`, `moveStep`); cada falha é
  mostrada à parte, e a edição já gravada fica contada ao quadro mesmo que mover falhe. Nenhum dos
  dois mostra nada antes de o servidor confirmar, e o desfecho é `saved`, `invalid`, com os erros de
  campo, ou `failed`, com a mensagem do erro.
- **`scene/dialog`** — um diálogo por tela, derivado da seleção (`SceneSelection`: nada, uma cena ou
  a criação) e do quadro de agora (`sceneDialogViewOf`): uma cena que o quadro já não tem fecha o
  diálogo, e nunca se mostra uma cópia velha. `useSceneDialog` liga o diálogo aos casos de uso: ao
  enviar, o diálogo fica aberto dizendo "Salvando…", não fecha enquanto grava, e fecha quando o
  servidor confirma; os erros de campo e a mensagem de uma gravação que falhou ficam nele, e abrir de
  novo começa sem eles. `BoardToolbar` tem o botão "Criar cena".
- **`app`** — a raiz da interface. `App` põe o roteador do navegador, e `AppRoutes` a moldura e, nela,
  três páginas: a `ProductionsPage` na raiz, com o `<h1>` e a lista de produções; a `ProductionPage`
  em `/producoes/:productionId`, que lê o identificador do endereço, texto de fora, e o recusa com o
  domínio, levando à `NotFoundPage` se ele não serve; e a própria `NotFoundPage` para o resto. O
  `ProductionBoard` **espera a produção**, porque as colunas vêm das etapas dela: enquanto a lista
  chega, avisa que carrega; se ela falha, mostra a falha com "Tentar de novo"; se a produção não está
  nela, mostra a `NotFoundPage`; e, achada, mostra o `<h1>` com o nome da produção, o caminho de
  volta à lista e o quadro, só com as cenas daquela produção e uma coluna por etapa dela.
  `AppErrorBoundary` é a única
  classe do projeto: se a árvore lança ao renderizar, mostra a `RecoveryScreen`, com o botão de
  recarregar, e registra `app.render_error` como `critical`; não cobre o erro de um tratador de
  evento nem o de uma promessa, que chegam à captura global. `StartupFailure` é a tela de quando o
  ambiente não serve e nem os casos de uso existem.
- **`production`** — a lista de produções. `useProductions` pede as produções ao montar e de novo
  quando a pessoa pede, e as entrega como `ProductionsView` (`loading`, `failure` ou `ready`); uma
  busca superada não muda nada. `ProductionList` escolhe a peça do estado: o aviso, a falha com
  "Tentar de novo", o aviso de que não há nenhuma ou um cartão para cada uma. O `ProductionCard` tem
  o nome como `h2` e link para o quadro, com a área do link cobrindo o cartão inteiro, a descrição e
  o total de cenas, que o `useSceneTotal` pede a cada cartão (`SceneTotalView`: contando,
  indisponível ou pronto; a falha da contagem não esconde o cartão nem leva a mensagem). A produção
  de um id é uma lista de zero ou uma (`productionOfId`), e o caminho do quadro vem de
  `productionPathOf`, com o id codificado.
- **`styles`** — o Tailwind e os tokens de cor do tema, importados por `main.tsx`.

Os textos que a pessoa lê ficam numa tabela por tela (`layoutCopy`, `dialogCopy`, `boardCopy`,
`sceneCardCopy`), e nenhum texto visível é digitado no JSX.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**, props em
arquivo próprio, sem `index.ts` e sem `export default`, e nenhum import sobe de pasta.

Saída real de `tree src/presentation --noreport`, com um comentário por arquivo. Regenere e cole
aqui a cada PR que mudar a árvore:

```text
src/presentation
├── app
│   ├── App.tsx                               # o roteador do navegador e as rotas
│   ├── appCopy.ts                            # os textos da raiz
│   ├── AppErrorBoundary.tsx                  # a única classe: o limite de erro de renderização
│   ├── AppErrorBoundaryProps.ts              # as props: o registrador e a árvore protegida
│   ├── AppErrorBoundaryState.ts              # o estado: se a árvore quebrou
│   ├── AppRoutes.tsx                         # a moldura, e dentro dela a página do estúdio
│   ├── RecoveryScreen.tsx                    # a tela no lugar de uma árvore quebrada
│   ├── reloadPage.ts                         # recarrega a página
│   ├── StartupFailure.tsx                    # a tela de quando o ambiente não serve
│   ├── StartupFailureProps.ts                # as props: a mensagem do erro de partida
│   ├── NotFoundPage.tsx                      # a página do endereço que não leva a lugar nenhum
│   ├── ProductionBoard.tsx                   # o título, o caminho de volta e o quadro de uma produção
│   ├── ProductionBoardProps.ts               # as props: o id da produção
│   ├── ProductionPage.tsx                    # lê o identificador do endereço e o valida
│   └── ProductionsPage.tsx                   # o título e a lista de produções
├── board
│   ├── Board.tsx                             # a região do quadro, uma coluna por etapa
│   ├── BoardColumn.tsx                       # a coluna, sem estado próprio
│   ├── BoardColumnProps.ts                   # as props: a coluna e os pedidos a ela
│   ├── boardCopy.ts                          # os textos do quadro
│   ├── BoardDnd.tsx                          # o arrastar: sensores, anúncios e sobreposição
│   ├── BoardDndProps.ts                      # as props: as colunas, o pedido de soltar e o quadro
│   ├── BoardProps.ts                         # as props: as colunas e os pedidos
│   ├── BoardScreen.tsx                       # liga o hook ao quadro e o diálogo da cena
│   ├── BoardToolbar.tsx                      # a barra acima do quadro, com "Criar cena"
│   ├── BoardToolbarProps.ts                  # as props: o pedido de criar
│   ├── ColumnDropZone.tsx                    # a coluna como alvo de soltura
│   ├── ColumnDropZoneProps.ts                # as props: a etapa e o conteúdo
│   ├── ColumnFailure.tsx                     # a falha da coluna, com "Tentar de novo"
│   ├── ColumnFailureProps.ts                 # as props: a mensagem e o pedido de tentar de novo
│   ├── columnsOf.ts                          # o estado da tela → uma coluna por etapa
│   ├── ColumnScenes.tsx                      # as cenas da coluna, o aviso de vazia e o rodapé
│   ├── ColumnScenesProps.ts                  # as props: as cenas, o que vem depois e o pedido
│   ├── ColumnSkeleton.tsx                    # a espera da primeira página
│   ├── ColumnView.ts                         # uma coluna como a tela a mostra
│   ├── counterIdSource.ts                    # os identificadores dos movimentos pendentes
│   ├── dnd
│   │   ├── activeSceneOf.ts                  # a cena arrastada, pelo identificador
│   │   ├── announcementsFor.ts               # os anúncios do arrastar, em português
│   │   ├── columnDropId.ts                   # o identificador de uma coluna como alvo
│   │   ├── columnLabelsOf.ts                 # o nome da coluna de um alvo, para o leitor de tela
│   │   ├── columnTargetOf.ts                 # o alvo de uma coluna
│   │   ├── DRAG_ACTIVATION_DELAY_MS.ts       # 200 ms de espera antes de arrastar, só no toque
│   │   ├── dragCopy.ts                       # os textos do arrastar
│   │   ├── DRAG_DISTANCE_PX.ts               # 5 px que o mouse anda para começar a arrastar
│   │   ├── DRAG_TOLERANCE_PX.ts              # 5 px de tolerância durante a espera do toque
│   │   ├── moveIntentFor.ts                  # o movimento de uma cena para um alvo
│   │   ├── mouseSensorOptions.ts             # a distância do sensor de mouse
│   │   ├── moveIntentOf.ts                   # o que soltar a cena sobre o alvo quer dizer
│   │   ├── MoveIntent.ts                     # a cena, o alvo e o lugar
│   │   ├── NoDropTarget.ts                   # o identificador não é de nenhum alvo
│   │   ├── NoMove.ts                         # soltar não é um movimento
│   │   ├── nothingToMove.ts                  # o valor de NoMove
│   │   ├── requireOtherTarget.ts             # recusa a cena solta sobre ela mesma
│   │   ├── sceneLabelsOf.ts                  # o nome da cena de um alvo, para o leitor de tela
│   │   ├── sceneTargetOf.ts                  # o alvo de uma cena
│   │   ├── sceneTitleOf.ts                   # o título de uma cena, para o leitor de tela
│   │   ├── targetLabelOf.ts                  # o nome de um alvo, para o leitor de tela
│   │   ├── toDropTarget.ts                   # o identificador de um alvo → DropTarget do domínio
│   │   ├── touchSensorOptions.ts             # a espera e a tolerância do sensor de toque
│   │   └── unknownDropTarget.ts              # o valor de NoDropTarget
│   ├── DraggableSceneCard.tsx                # o cartão arrastável pela alça, e alvo de soltura
│   ├── DraggableSceneCardProps.ts            # as props: a cena e se está pendente
│   ├── DropSceneDeps.ts                      # o que dropScene precisa
│   ├── dropScene.ts                          # uma cena solta: o movimento, se for permitido
│   ├── loadColumnPage.ts                     # pede uma página e conta ao quadro o que aconteceu
│   ├── MoreFooter.tsx                        # o rodapé do "carregar mais", por tabela
│   ├── MoreFooterProps.ts                    # as props: o que a coluna oferece e o pedido
│   ├── runMove.ts                            # faz o movimento: mostra, grava, confirma ou desfaz
│   ├── state                                 # o estado da tela do quadro: um escritor só
│   │   ├── BoardAction.ts                    # as dez ações, por kind
│   │   ├── boardReducer.ts                   # só despacha, por tabela
│   │   ├── boardTransitions.ts               # a tabela: uma função por ação
│   │   ├── BoardViewState.ts                 # o quadro, o carregamento de cada coluna e o aviso
│   │   ├── ColumnLoad.ts                     # idle | loading | failure | ready
│   │   ├── firstPageActions.ts               # as ações da primeira página
│   │   ├── firstPageFailed.ts                # a primeira página falhou: a mensagem
│   │   ├── firstPageLoaded.ts                # a primeira página chegou: troca as cenas
│   │   ├── firstPageRequested.ts             # pediu a primeira página: a espera
│   │   ├── columnLoadOf.ts                   # o carregamento de uma etapa; a que o quadro não conhece está parada
│   │   ├── initialBoardViewStateOf.ts        # o estado das etapas da produção antes de qualquer pedido
│   │   ├── MoreScenes.ts                     # none | available | loading | failed
│   │   ├── moveRefused.ts                    # a gravação falhou: o pendente sai e o erro vira aviso
│   │   ├── moveRequested.ts                  # soltou num lugar permitido: entra nos pendentes
│   │   ├── moveSucceeded.ts                  # o servidor confirmou: o pendente vira o que ele devolveu
│   │   ├── nextPageActions.ts                # as ações da página seguinte
│   │   ├── nextPageFailed.ts                 # a página seguinte falhou: a mensagem e a página
│   │   ├── nextPageLoaded.ts                 # a página seguinte chegou: junta as cenas
│   │   ├── nextPageRequested.ts              # pediu a página seguinte: a espera
│   │   ├── PageActions.ts                    # pediu, chegou e falhou de uma página
│   │   ├── ReadyColumnLoad.ts                # a variante ready de ColumnLoad
│   │   ├── readyLoad.ts                      # a coluna pronta, com o que vem depois
│   │   ├── sceneSaved.ts                     # o servidor confirmou uma cena criada ou editada
│   │   ├── whenReady.ts                      # transforma o carregamento só da coluna pronta
│   │   └── withLoad.ts                       # o estado com o carregamento de uma coluna trocado
│   ├── totalsOf.ts                           # o total da coluna: zero ou um número
│   ├── UseBoardResult.ts                     # o que o hook entrega: colunas e pedidos
│   └── useBoard.ts                           # liga o carregamento ao estado
├── common
│   ├── ErrorMessagesProps.ts                 # as props: os ids e as mensagens
│   └── ErrorMessages.tsx                     # zero ou um alerta por mensagem
├── context
│   ├── failWithoutUseCases.ts                # a falha, com a mensagem, quando não há provedor
│   ├── UseCasesContext.ts                    # o contexto, sem valor padrão que funcione
│   ├── UseCasesProviderProps.ts              # as props: os casos de uso e a árvore
│   ├── UseCasesProvider.tsx                  # entrega os casos de uso à árvore
│   └── useUseCases.ts                        # lê os casos de uso do provedor mais próximo
├── layout
│   ├── Header.tsx                            # o cabeçalho, com o nome do produto
│   ├── layoutCopy.ts                         # os textos do layout
│   ├── Layout.tsx                            # a moldura: cabeçalho, navegação e <main>
│   ├── mainNavigation.ts                     # os destinos da navegação lateral
│   ├── NavigationItem.ts                     # um destino: texto, rota e ícone
│   ├── sidebarLinkClass.ts                   # as classes do link, atual ou não
│   └── Sidebar.tsx                           # a navegação principal
├── production
│   ├── productionCopy.ts                     # os textos da lista de produções
│   ├── ProductionCard.tsx                    # o cartão de uma produção: nome, descrição, total e link
│   ├── ProductionCardProps.ts                # as props: a produção
│   ├── ProductionList.tsx                    # a peça do estado das produções
│   ├── ProductionListProps.ts                # as props: as produções e o pedido de tentar de novo
│   ├── productionListOf.ts                   # as produções a oferecer, vazia enquanto não há
│   ├── productionOfId.ts                     # a produção de um id: zero ou uma
│   ├── productionPathOf.ts                   # o caminho do quadro de uma produção
│   ├── sceneTotalLabelOf.ts                  # o texto do total de cenas
│   ├── sceneTotalLoadingView.ts              # o total enquanto a contagem não chegou
│   ├── SceneTotalView.ts                     # loading | failure | ready
│   ├── sceneTotalViewOf.ts                   # o que a contagem devolveu → a vista
│   ├── useSceneTotal.ts                      # liga a contagem ao cartão
│   ├── productionsLoadingView.ts             # a vista de onde toda busca parte
│   ├── ProductionsFailure.tsx                # a falha, com "Tentar de novo"
│   ├── ProductionsFailureProps.ts            # as props: a mensagem e o pedido
│   ├── ProductionsLoading.tsx                # o aviso de que carrega
│   ├── ProductionsView.ts                    # loading | failure | ready
│   ├── productionsViewOf.ts                  # o que a busca devolveu → a vista
│   ├── UseProductionsResult.ts               # o que o hook entrega
│   └── useProductions.ts                     # carrega as produções ao montar e quando se pede
├── scene
│   ├── card
│   │   ├── sceneCardCopy.ts                  # os textos do cartão
│   │   ├── SceneCardProps.ts                 # as props: a cena, se está pendente e o pedido de abrir
│   │   └── SceneCard.tsx                     # o título, que abre a cena, o episódio e o local
│   ├── dialog
│   │   ├── closedSelection.ts                # a seleção de quem não pediu nada
│   │   ├── DialogFeedback.ts                 # erros de campo, mensagens e se está gravando
│   │   ├── feedbackOf.ts                     # o que o diálogo diz depois de um envio que não gravou
│   │   ├── idleFeedback.ts                   # o diálogo antes de qualquer envio
│   │   ├── sceneDialogCopy.ts                # os textos do diálogo
│   │   ├── SceneDialogProps.ts               # as props: o que mostrar e os pedidos
│   │   ├── SceneDialog.tsx                   # o diálogo da cena, um por tela
│   │   ├── sceneDialogViewOf.ts              # a seleção e o quadro → o que o diálogo mostra
│   │   ├── SceneDialogView.ts                # closed | editing | creating
│   │   ├── SceneSelection.ts                 # none | existing | creating
│   │   ├── submitOf.ts                       # envia o que o diálogo mostra: edita ou cria
│   │   ├── UseSceneDialogProps.ts            # as props do hook: o quadro e onde contar
│   │   ├── UseSceneDialogResult.ts           # o que o hook entrega
│   │   └── useSceneDialog.ts                 # liga o diálogo aos casos de uso
│   ├── form
│   │   ├── emptySceneFormValues.ts           # o formulário de uma cena nova
│   │   ├── errorsOfField.ts                  # as mensagens de um campo, ou nenhuma
│   │   ├── focusFirstInvalid.ts              # leva o foco ao primeiro campo inválido
│   │   ├── sceneFormCopy.ts                  # os textos do formulário
│   │   ├── SceneFormProps.ts                 # as props: valores, erros, etapas e envio
│   │   ├── SceneForm.tsx                     # o formulário, para criar e editar
│   │   ├── sceneFormValuesOf.ts              # os valores de uma cena que existe
│   │   ├── SceneFormValues.ts                # o que a pessoa digitou, tudo como texto
│   │   ├── stepOptionsOf.ts                  # a etapa atual e a seguinte
│   │   ├── StepOption.ts                     # uma etapa que o formulário oferece
│   │   └── useFocusFirstInvalid.ts           # o foco no primeiro campo inválido, ao mudar os erros
│   └── save
│       ├── changesInputOf.ts                 # só os campos de texto que a pessoa mudou
│       ├── moveStep.ts                       # leva a cena à etapa escolhida
│       ├── SaveDeps.ts                       # os casos de uso e onde contar
│       ├── saveNewScene.ts                   # envia uma cena nova
│       ├── SaveOutcome.ts                    # saved | invalid | failed
│       ├── saveResults.ts                    # os três desfechos prontos
│       ├── saveSceneEdit.ts                  # envia a edição de uma cena que existe
│       └── updateThenMove.ts                 # grava a edição e depois move a cena
├── styles
│   ├── global.css                            # o Tailwind e a base: fonte e cores do tema
│   └── theme.css                             # os tokens de cor, claros e escuros
└── ui
    ├── button
    │   ├── ButtonProps.ts                    # as props de <button>, mais variant e size
    │   ├── Button.tsx                        # o botão nativo do projeto
    │   └── buttonVariants.ts                 # as classes por variante e tamanho
    ├── card
    │   ├── CardProps.ts                      # as props de <div>
    │   └── Card.tsx                          # a caixa do projeto
    ├── cn.ts                                 # junta classes e resolve o conflito
    ├── dialog
    │   ├── dialogCopy.ts                     # os textos do diálogo
    │   ├── DialogProps.ts                    # open, title, onClose e children
    │   └── Dialog.tsx                        # o diálogo modal sem conteúdo do projeto
    ├── field
    │   ├── FieldControlProps.ts              # o que o Field entrega ao controle: id e aria-*
    │   ├── FieldProps.ts                     # o rótulo, os erros e o controle
    │   └── Field.tsx                         # liga rótulo, controle e erros
    ├── input
    │   ├── InputProps.ts                     # as props de <input>
    │   └── Input.tsx                         # o campo de texto nativo do projeto
    ├── select
    │   ├── SelectProps.ts                    # as props de <select>
    │   └── Select.tsx                        # a lista de escolha nativa do projeto
    └── textarea
        ├── TextareaProps.ts                  # as props de <textarea>
        └── Textarea.tsx                      # o campo de várias linhas nativo do projeto
```

## Exemplo de uso

```tsx
// a raiz entrega os casos de uso montados; um hook de tela os lê
<UseCasesProvider useCases={useCases}>
  <Dialog open={isOpen} title='Detalhes da cena' onClose={close}>
    <ErrorMessages ids={['erro-titulo']} messages={['Informe o título.']} />
  </Dialog>
</UseCasesProvider>
```

## Dependências externas

`react`, `react-router-dom`, `@headlessui/react`, `lucide-react`, `@dnd-kit/core`,
`class-variance-authority`, `clsx` e `tailwind-merge`. Todas são só da apresentação, e nenhuma outra
camada as importa. O `@dnd-kit/sortable` não foi adotado: o domínio já calcula o lugar da cena
(`placeInSlot`), e o `core` basta para o ponteiro e o teclado.

## Testes

Vitest com `jsdom` e o Testing Library, em `tests/presentation/`, espelhando esta pasta. A consulta é
sempre por papel, rótulo ou texto, a árvore de acessibilidade que a pessoa usa, e o teste importa o
texto da tabela de textos em vez de repeti-lo. Cada componente passa por `expectNoViolations`, o
auxiliar próprio sobre o `axe-core`, com a regra de contraste desligada, porque o `jsdom` não calcula
cor. O `axe` é um piso: o leitor de tela, o zoom e o arrastar real ficam no roteiro manual de cada PR
de interface. `tests/setup.ts` registra os comparadores do `jest-dom` e desmonta a árvore ao fim de
cada teste.

### Executar

```bash
pnpm vitest run tests/presentation
```

### Cobertura

Ainda não há medição de cobertura por ferramenta. A garantia é por regra: `testsMirrorSource` exige
que toda peça com valor em execução tenha o teste no mesmo caminho, e a tabela abaixo é o inventário.

| Peça | Teste que a cobre |
|---|---|
| `cn` | `cn.test.ts` (a ordem, o que é falso descartado, o objeto, e a última classe vencendo a disputa) |
| `buttonVariants`, `Button` | os dois `*.test.ts*` de mesmo nome (a variante e o tamanho, `type="button"` sem dizer e `submit` quando dito, `onClick` e o desabilitado, a classe de quem usa vencendo, `ref`, o botão de ícone com nome, e sem violação do `axe`) |
| `Input` | `Input.test.tsx` (o rótulo associado, o que se digita, os atributos nativos, `aria-invalid`, a classe de quem usa, `ref`, e sem violação do `axe`) |
| `Card` | `Card.test.tsx` (o conteúdo, só tokens do tema, a classe de quem usa vencendo, os atributos de `<div>`, e sem violação do `axe`) |
| `dialogCopy`, `Dialog` | os dois `*.test.ts*` de mesmo nome (fechado sem nada na página, `role="dialog"` com `aria-modal` e o título como nome e como `h2`, o botão e o Esc pedindo para fechar, o foco entrando e voltando a quem abriu, e sem violação do `axe`) |
| `ErrorMessages` | `ErrorMessages.test.tsx` (sem mensagem, nada; um alerta por mensagem com o seu `id`, na ordem; e sem violação do `axe`) |
| `UseCasesContext`, `UseCasesProvider`, `useUseCases`, `failWithoutUseCases` | os quatro `*.test.ts*` de mesmo nome (sem provedor o contexto é `undefined`, a árvore recebe o mesmo conjunto, o provedor de dentro vale mais, e sem provedor falha com a mensagem) |
| `layoutCopy`, `mainNavigation`, `sidebarLinkClass` | os três `*.test.ts` de mesmo nome (nenhum texto vazio, o estúdio como único destino com ícone, e o destaque do link atual com o foco visível nos dois casos) |
| `Header`, `Sidebar`, `Layout` | os três `*.test.tsx` de mesmo nome (o marco `banner` sem título, a navegação nomeada com `aria-current`, os três marcos, a rota em `<main>`, um só `h1`, e sem violação do `axe`) |
| `boardReducer`, `boardTransitions`, `initialBoardViewStateOf`, `columnLoadOf`, `withLoad`, `whenReady`, `readyLoad` | os sete `*.test.ts` de mesmo nome (pedir, receber e pedir mais levam a coluna do esqueleto às cenas das duas páginas; a falha e a recarga; o estado recebido intacto; só a coluna pronta é transformada; a página seguinte oferecida acompanha as que chegaram) |
| `firstPageRequested`, `firstPageLoaded`, `firstPageFailed`, `nextPageRequested`, `nextPageLoaded`, `nextPageFailed` | os seis `*.test.ts` de mesmo nome (a espera, as cenas trocadas ou juntas sem duplicar, o total do servidor, a mensagem do erro, e as outras colunas e o quadro intactos) |
| `firstPageActions`, `nextPageActions`, `loadColumnPage` | os três `*.test.ts` de mesmo nome (as três ações de cada família; pedir e depois chegar ou falhar, com a mensagem do erro; o pedido superado sem contar nada; a consulta com o tamanho do projeto; a página que não existe sem chamar o caso de uso) |
| `columnsOf`, `totalsOf`, `useBoard` | os três `*.test.ts*` de mesmo nome (uma coluna por etapa na ordem do fluxo, o movimento pendente na coluna de destino, o total só da coluna pronta; as cinco primeiras páginas pedidas ao montar, a falha de uma que não atrapalha as outras, `reload`, `loadMore` e a identidade estável dos pedidos; `drop` mostra a cena na etapa seguinte na hora, pendente, a confirma, a desfaz com aviso e recarga na falha, e não chama o caso de uso quando a regra recusa) |
| `boardCopy`, `sceneCardCopy` | os dois `*.test.ts` de mesmo nome (nenhum texto vazio) |
| `Board`, `BoardColumn`, `BoardScreen`, `ColumnSkeleton`, `ColumnFailure`, `ColumnScenes`, `MoreFooter` | os sete `*.test.tsx` de mesmo nome (a região com nome e uma coluna por etapa; o esqueleto, a falha, as cenas e o vazio de cada coluna; o rodapé de cada estado; e a tela de ponta a ponta com o caso de uso falso: cenas na coluna da etapa, a falha de uma coluna, "Tentar de novo", "Carregar mais"; e sem violação do `axe`) |
| `SceneCard` | `SceneCard.test.tsx` (o título como `h3` e botão que abre a cena, por clique, Enter e Espaço, o episódio, o local só quando há, "Gravando…" e mais apagado só quando pendente, e sem violação do `axe`) |
| `Field`, `Select`, `Textarea` | os três `*.test.tsx` de mesmo nome (o rótulo associado, o erro ligado por `aria-describedby` e `aria-invalid` e anunciado, dois campos sem identificador repetido, a escolha e o texto digitado, e sem violação do `axe`) |
| `emptySceneFormValues`, `sceneFormValuesOf`, `sceneFormCopy`, `stepOptionsOf`, `errorsOfField`, `focusFirstInvalid`, `useFocusFirstInvalid` | os sete `*.test.ts*` de mesmo nome (o formulário vazio na primeira etapa, os valores da cena, a etapa atual e a seguinte, e a última etapa só com a atual; as mensagens de um campo ou nenhuma; o foco no primeiro campo inválido, e nada sem formulário ou sem erro) |
| `SceneForm` | `SceneForm.test.tsx` (cada campo com rótulo, os valores iniciais, a lista de etapas só quando há opções, o envio com tudo como texto, `noValidate`, `maxLength`, o erro ligado ao campo com o foco no primeiro inválido, a mensagem de falha, "Salvando…" ignorando o envio, e sem violação do `axe`) |
| `saveResults`, `changesInputOf`, `saveNewScene`, `moveStep`, `updateThenMove`, `saveSceneEdit` | os seis `*.test.ts` de mesmo nome (os três desfechos; só o que mudou na edição; criar ao fim da primeira coluna e contar ao quadro; recusar todos os campos de uma vez sem pedir nada; mesma etapa sem pedir nada; editar e depois mover, cada falha à parte, com a edição já gravada contada ao quadro) |
| `sceneDialogViewOf`, `sceneDialogCopy`, `idleFeedback`, `closedSelection`, `feedbackOf`, `submitOf`, `useSceneDialog` | os sete `*.test.ts*` de mesmo nome (a cena que o quadro já não tem fecha o diálogo; o que cada desfecho deixa no diálogo; editar, criar ou nada; abrir, criar, fechar, não fechar enquanto grava, e abrir de novo sem o erro anterior) |
| `SceneDialog`, `BoardToolbar` | os dois `*.test.tsx` de mesmo nome (fechado sem nada na página; os detalhes com a etapa atual e a seguinte; a cena nova sem lista de etapas; Fechar e Esc; o que a última tentativa disse; o botão "Criar cena"; e sem violação do `axe`) |
| `sceneSaved` | `sceneSaved.test.ts` (a cena nova entra na coluna da etapa, a editada troca a que havia sem duplicar, a movida passa de coluna, e os pendentes, o aviso e o carregamento não mudam) |
| `moveRequested`, `moveSucceeded`, `moveRefused` | os três `*.test.ts` de mesmo nome (o movimento entra nos pendentes e a tela já o mostra, o aviso anterior sai; o pendente vira a cena que o servidor devolveu; a falha tira o movimento e os seguintes da mesma cena, e só deles, e vira aviso) |
| `columnDropId`, `DRAG_ACTIVATION_DELAY_MS`, `DRAG_TOLERANCE_PX`, `DRAG_DISTANCE_PX`, `mouseSensorOptions`, `touchSensorOptions`, `nothingToMove`, `unknownDropTarget`, `dragCopy` | os nove `*.test.ts` de mesmo nome (os valores e os textos do arrastar, em português; o mouse sem espera e o toque com espera) |
| `toDropTarget`, `columnTargetOf`, `sceneTargetOf`, `activeSceneOf`, `requireOtherTarget`, `moveIntentFor`, `moveIntentOf` | os sete `*.test.ts` de mesmo nome (soltar sobre uma coluna leva a cena ao fim dela, e sobre uma cena a põe no lugar dela; o identificador que não é de nada não é um alvo; pular ou voltar etapa, soltar sobre si mesmo e cena ou alvo inexistentes não são movimento) |
| `sceneTitleOf`, `columnLabelsOf`, `sceneLabelsOf`, `targetLabelOf`, `announcementsFor` | os cinco `*.test.ts` de mesmo nome (os nomes que o leitor de tela lê, e os quatro anúncios em português, inclusive soltar fora de qualquer destino) |
| `counterIdSource`, `runMove`, `dropScene` | os três `*.test.ts` de mesmo nome (os identificadores em sequência; mostrar na hora e gravar, confirmar com a cena do servidor, desfazer e recarregar origem e destino na falha; o que não é movimento não pede nada) |
| `DraggableSceneCard`, `ColumnDropZone`, `BoardDnd` | os três `*.test.tsx` de mesmo nome (a alça com nome e papel em português; a cena pendente; pegar com Espaço, cancelar com Esc e soltar anunciados, e o `onDrop` com a cena e o destino; e sem violação do `axe`) |
| `appCopy`, `reloadPage` | os dois `*.test.ts` de mesmo nome (nenhum texto vazio; recarregar chama o navegador) |
| `RecoveryScreen`, `StartupFailure`, `AppErrorBoundary` | os três `*.test.tsx` de mesmo nome (o título e o alerta, o botão que recarrega; a mensagem do erro de partida; a árvore intacta sem erro, a tela de recuperação e o registro `app.render_error` com erro de renderização; e sem violação do `axe`) |
| `ProductionsPage`, `ProductionPage`, `ProductionBoard`, `NotFoundPage`, `AppRoutes`, `App` | os seis `*.test.tsx` de mesmo nome (a lista com um só `h1`, a falha com "Tentar de novo"; o identificador do endereço lido, decodificado e recusado, e a ausência dele; o título com o nome da produção do quadro; o aviso enquanto as produções chegam, a falha com "Tentar de novo" e a página de "não encontrada" se a produção não está na lista; uma coluna por etapa dela, com os nomes dela, e o quadro que pede só as cenas dela e só dessas etapas; o caminho de volta; a moldura em cada rota) |
| `productionCopy`, `productionsLoadingView`, `productionsViewOf`, `productionListOf`, `productionOfId`, `productionPathOf` | os seis `*.test.ts` de mesmo nome (a vista que carrega; `ready` e `failure` a partir do resultado; a lista vazia enquanto não há; a produção de um id, nenhuma se não está e uma só se o id se repete; o caminho com o id codificado) |
| `sceneTotalLoadingView`, `sceneTotalViewOf`, `sceneTotalLabelOf`, `useSceneTotal` | os quatro `*.test.ts*` de mesmo nome (a contagem que ainda não chegou; `ready` e `failure` sem a mensagem; "1 cena" e "N cenas" e as frases de contando e indisponível; carrega, falha, contagem superada e recontar se a produção muda) |
| `useProductions`, `ProductionsLoading`, `ProductionsFailure`, `ProductionList`, `ProductionCard` | os cinco `*.test.ts*` de mesmo nome (carrega, falha, busca superada e buscar de novo; o aviso como `status`; o alerta e "Tentar de novo"; um cartão por produção, e o aviso de que não há nenhuma; o cartão com o nome como link, a descrição e o total de cenas, inclusive quando a contagem falha; e sem violação do `axe`) |
| Estrutura da camada | os testes de `tests/architecture`, entre eles `dependencyRule` e `oneExportPerFile` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `ButtonProps`, `InputProps`, `CardProps`, `DialogProps`, `ErrorMessagesProps`, `UseCasesProviderProps`, `NavigationItem`, `BoardProps`, `BoardColumnProps`, `ColumnFailureProps`, `ColumnScenesProps`, `MoreFooterProps`, `SceneCardProps`, `FieldProps`, `FieldControlProps`, `SelectProps`, `TextareaProps`, `SceneFormProps`, `SceneFormValues`, `StepOption`, `SaveDeps`, `SaveOutcome`, `SceneSelection`, `SceneDialogView`, `SceneDialogProps`, `DialogFeedback`, `UseSceneDialogProps`, `UseSceneDialogResult`, `BoardToolbarProps`, `ColumnView`, `UseBoardResult`, `BoardAction`, `BoardViewState`, `ColumnLoad`, `MoreScenes`, `ReadyColumnLoad`, `PageActions`, `AppErrorBoundaryProps`, `AppErrorBoundaryState`, `StartupFailureProps`, `ProductionsView`, `ProductionPickerProps`, `ProductionSelectProps`, `ProductionsFailureProps`, `UseProductionsResult` | os testes de quem as recebe | são formas de dados |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #23 | Nasce a camada: `cn`, `Button`, `Input`, `Card` e `Dialog` em `ui`; `ErrorMessages` em `common`; `UseCasesContext`, `UseCasesProvider` e `useUseCases` em `context`; `Layout`, `Header` e `Sidebar` em `layout`. Nenhuma tela existe ainda. |
| #24 | Acrescenta o quadro só de leitura: `useBoard`, o reducer em `board/state` (`BoardAction`, `ColumnLoad`, `MoreScenes`), `loadColumnPage`, `BoardScreen`, `Board`, `BoardColumn` sem estado próprio, o esqueleto, a falha, o vazio e o "carregar mais" de cada coluna, e o `SceneCard`. Ainda não se arrasta, abre nem cria uma cena. |
| #25 | Acrescenta o arrastar e reordenar: `BoardDnd` (sensores de ponteiro e de teclado, anúncios em português, sobreposição), `DraggableSceneCard` com alça, `ColumnDropZone`, `toDropTarget`, `moveIntentOf`, `dropScene` e `runMove`. O movimento aparece na hora, pendente, e some com aviso e recarga se a gravação falhar. `BoardViewState` ganha o `notice`, `BoardAction` ganha três ações, `ColumnView` ganha `pendingSceneIds`, e `useBoard` entrega `notice` e `drop`. |
| #26 | Acrescenta o diálogo da cena: abrir pelo título, editar, mudar para a etapa seguinte e criar. `ui` ganha `Field`, `Select` e `Textarea`; `scene/form`, `scene/save` e `scene/dialog` são novos, com `useSceneDialog`; `SceneCard` ganha `onOpen`, e o título passa a ser um botão. `BoardAction` ganha `sceneSaved`, `useBoard` entrega `board` e `sceneSaved`, e `BoardScreen` monta a barra com "Criar cena", o quadro e o diálogo. |
| #27 | Corrige o arrastar com o mouse: o sensor de ponteiro esperava 200 ms parado e cancelava se a mão andasse nesse intervalo, e por isso um arrasto normal não começava. Passa a haver um sensor de mouse, que começa depois de andar 5 px (`DRAG_DISTANCE_PX`, `mouseSensorOptions`), e um de toque, que mantém a espera (`touchSensorOptions`); `pointerSensorOptions` sai. |
| #27 | Acrescenta a raiz: `app` (`App`, `AppRoutes`, `StudioPage` com o `<h1>` do nome da produção, `AppErrorBoundary`, `RecoveryScreen` e `StartupFailure`), `production` (`useProductions`, `ProductionPicker` e a escolha da produção) e `styles` (o Tailwind e os tokens do tema, que saem do código herdado). O quadro e o diálogo passam a ser montados por uma página. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/presentation/
```
