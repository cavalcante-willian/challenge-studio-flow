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

Este PR traz a **base** da apresentação: os primitivos de interface, a moldura da página, o contexto
dos casos de uso e o componente que mostra erro. Nenhuma tela existe ainda, e cada peça abaixo é usada
pelas telas dos PRs seguintes.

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

Os textos que a pessoa lê ficam numa tabela por tela (`layoutCopy`, `dialogCopy`), e nenhum texto
visível é digitado no JSX.

## Estrutura

Convenção aplicada em toda a camada: **uma peça por arquivo, com o nome do arquivo**, props em
arquivo próprio, sem `index.ts` e sem `export default`, e nenhum import sobe de pasta.

Saída real de `tree src/presentation --noreport`, com um comentário por arquivo. Regenere e cole
aqui a cada PR que mudar a árvore:

```text
src/presentation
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
    └── input
        ├── InputProps.ts                     # as props de <input>
        └── Input.tsx                         # o campo de texto nativo do projeto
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

`react`, `react-router-dom`, `@headlessui/react`, `lucide-react`, `class-variance-authority`, `clsx`
e `tailwind-merge`. Todas são só da apresentação, e nenhuma outra camada as importa.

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
| Estrutura da camada | os testes de `tests/architecture`, entre eles `dependencyRule` e `oneExportPerFile` |

Peças sem teste próprio, só de tipos, que o compilador confere e que cada peça que as usa exercita:

| Peça sem teste próprio | Coberta junto de | Por quê |
|---|---|---|
| `ButtonProps`, `InputProps`, `CardProps`, `DialogProps`, `ErrorMessagesProps`, `UseCasesProviderProps`, `NavigationItem` | os testes de quem as recebe | são formas de dados |

## Evolução

| PR | Mudança no contrato desta camada |
|---|---|
| #23 | Nasce a camada: `cn`, `Button`, `Input`, `Card` e `Dialog` em `ui`; `ErrorMessages` em `common`; `UseCasesContext`, `UseCasesProvider` e `useUseCases` em `context`; `Layout`, `Header` e `Sidebar` em `layout`. Nenhuma tela existe ainda. |

## Histórico de mudanças internas

```bash
git log --oneline -- src/presentation/
```
