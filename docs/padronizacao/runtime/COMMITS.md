[← Índice](../../PADRONIZACAO_INDEX.md) · [← OBSERVABILIDADE.md](OBSERVABILIDADE.md)

# Mensagens de Commit — Conventional Commits em Português

> **Escopo**: o padrão de mensagens de commit e de Pull Request do projeto:
> Conventional Commits em português, o vocabulário de escopos (as áreas **deste**
> projeto), o fluxo de branches, a mensagem escrita em arquivo, o changelog (um
> comando) e o **plano de commits** da refatoração.
>
> **Nota sobre o que foi verificado**: os dois comandos de changelog (seção 9) e a
> expressão de formato do título (seção 7) foram executados num repositório
> descartável, com mensagens certas e erradas — acusaram exatamente as erradas. O
> que **não** é verificável por máquina está dito na seção 7. As mensagens de
> exemplo são ilustrativas: a regra normativa é o texto conceitual.
>
> **Estado do repositório**: o projeto está hoje **sem `.git`**, de propósito, para
> que nada atinja o remoto original. Este documento é o contrato para quando
> houver um repositório; **não** presume qual remoto nem como a entrega final é
> feita — isso é decisão do autor, registrada no PR.

Define Conventional Commits 1.0.0 em português: formato, tipos, vocabulário
fechado de escopos, exemplos, rodapés, atomicidade, branches, as verificações
antes do push, a estrutura do Pull Request, o changelog e as regras de Markdown
que mantêm a mensagem legível em qualquer dispositivo.

**Quando consultar:**

- Antes de qualquer commit — tipo, escopo e formato da descrição
- Ao nomear uma branch
- Ao escrever a mensagem do commit e a descrição do PR
- Ao planejar a ordem dos commits da refatoração ([seção 11](#11-plano-de-commits-da-refatoração))

---

## Premissas do Fluxo

| Tema | Regra neste projeto |
|---|---|
| Comandos nos exemplos | `pnpm` ([`BUILD.md`](../qualidade/BUILD.md#8-comandos-padrão-e-artefatos-descartáveis)) |
| Escopos | **áreas deste projeto**: `cenas`, `quadro`, `producoes`… |
| Gate remoto | check `CI` ([`CICD.md`](../qualidade/CICD.md#2-gate-de-merge)) + `pnpm check` local + checklist do PR |
| Fluxo | `branch` → Pull Request → `main`; a `main` não recebe push direto |
| Onde mora a mensagem | **em arquivo**, revisada antes do uso (seção 7) |
| Breaking change | **`!` no título e** `BREAKING CHANGE:` no corpo, **consistentes** |
| `release/vX.Y.Z` | **não existe** (sem release — [`CICD.md`](../qualidade/CICD.md#3-publicação--não-existe)); o escopo e o tipo `ci` **existem** |
| Changelog | **um comando** sobre `git log` (seção 9) |
| Dado e código no mesmo PR | a mudança de `api.json` (`position`, `productionId`) e o código que a usa vão **juntos** ([`API.md`](../qualidade/API.md)) |
| Corpo do PR | **4 seções + 2 condicionais** (seção 8) |

---

## 1. Formato do Commit

Todo commit segue Conventional Commits 1.0.0, com descrição em **português, no
infinitivo**:

```text
tipo(escopo): descricao no infinitivo

[corpo opcional — o porquê, não o que: o diff já mostra o que]

[rodapé opcional — BREAKING CHANGE:, Refs:]
```

Com *breaking change*, o título leva `!` antes dos dois-pontos:

```text
tipo(escopo)!: descricao no infinitivo
```

**Por quê:** o histórico é matéria-prima de duas coisas que ninguém faz à mão — o
changelog (seção 9) e a leitura do `git log` na mesma língua da documentação.
Mensagem fora do padrão não é estética: é entrada ruim no changelog e histórico
que máquina não processa.

### Tipos válidos

| Tipo | Quando usar |
|---|---|
| `feat` | Funcionalidade nova para quem usa o aplicativo |
| `fix` | Correção de bug |
| `docs` | Apenas documentação, incluindo `docs/padronizacao/` |
| `style` | Formatação sem mudança de comportamento — raro à mão ([`BUILD.md`](../qualidade/BUILD.md#9-formatação-e-análise-estática)) |
| `refactor` | Refatoração sem mudança de comportamento observável |
| `perf` | Melhoria de desempenho ([`PERFORMANCE.md`](../qualidade/PERFORMANCE.md)) |
| `test` | Adição ou correção de testes ([`TESTES.md`](../qualidade/TESTES.md)) |
| `build` | Build, dependências e lock file ([`BUILD.md`](../qualidade/BUILD.md)) |
| `ci` | Pipeline de CI (`.github/`) |
| `chore` | Manutenção que não se encaixa nos tipos acima |

Tipo inventado (`update`, `hotfix`, `wip`, `minor`) não existe: o conjunto é
fechado.

### Regras da descrição

- **Modo infinitivo**: "adicionar", "corrigir", "remover", "extrair" — nunca
  "adiciona", "adicionado", "adicionando".
- **Minúscula após os dois pontos.**
- **Sem ponto final.**
- **Até 72 caracteres** na primeira linha, contados em **caracteres**, não em
  bytes (`ã` e `ç` contam um) — `git log --oneline` não quebra linha.
- **Escopo presente e válido**, da [seção 2](#2-escopos).
- **Português**, descrição e corpo. As palavras-chave de tipo (`feat`, `fix`…)
  permanecem em inglês: são o vocabulário do padrão. **Identificadores de código
  também** (`SceneId`, `latestOnly`), escritos entre crases, porque o código é em
  inglês ([`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md)).
- **Segunda linha em branco** quando há corpo.
- **`!` e `BREAKING CHANGE:` andam juntos**: o corpo com `BREAKING CHANGE:` sem `!`
  no título é recusado, porque as ferramentas de changelog procuram o `!`.
- **Se há `Refs:`, o formato é `Refs: #NNN`** (vários: `Refs: #12, #13`).
- **O corpo explica o porquê, não o quê** — o que precisava mudar, o que foi
  considerado em vez disso, o que o teste cobre.

```text
# CORRETO
feat(cenas): criar cena pelo formulário com validação de campos

# ERRADO — particípio ou 3ª pessoa
feat(cenas): criada cena pelo formulário
feat(cenas): cria cena pelo formulário
```

---

## 2. Escopos

O escopo é **obrigatório** e o vocabulário é **fechado**. A tabela é o inventário
das áreas do sistema; área nova que não couber em nenhuma linha entra na tabela
**no mesmo PR** que cria o commit com aquele escopo.

**Áreas de negócio:**

| Escopo | Área |
|---|---|
| `cenas` | Criar, editar, excluir e consultar cenas |
| `quadro` | Colunas, movimento entre etapas, reordenação e paginação por coluna |
| `producoes` | Seleção e listagem de produções |

**Camadas do sistema** (mudança que cruza áreas ou é específica de uma camada —
[`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)):

| Escopo | Área |
|---|---|
| `dominio` | Tipos de valor, regras, `Result`, erros, relógio |
| `aplicacao` | Casos de uso, portas, `latestOnly`, `serialByKey` |
| `infraestrutura` | Adaptadores: HTTP, log, armazenamento |
| `apresentacao` | Componentes, estado do quadro, textos, tokens de estilo |
| `composicao` | A raiz de composição e a leitura do ambiente |

**Transversais:**

| Escopo | Área |
|---|---|
| `api` | Contrato com o servidor ([`API.md`](../qualidade/API.md)) e `api.json` |
| `erros` | Categorias, códigos e mensagens de erro |
| `validacao` | Regras de campo e validação das respostas |
| `assincronia` | Cancelamento, corrida, reversão otimista |
| `acessibilidade` | Rótulos, foco, teclado, contraste |
| `seguranca` | Cabeçalhos, CSP, mascaramento, auditoria |
| `performance` | Renderização, paginação, tamanho do pacote |
| `observabilidade` | Log, correlação, diagnóstico |
| `configuracao` | Variáveis de ambiente, `vite.config.ts`, `tsconfig` |
| `padronizacao` | A suíte `docs/padronizacao/` |
| `testes` | Suíte de testes, fábricas, fakes e testes de arquitetura |
| `docs` | Documentação geral sem assunto próprio (README, `docs/`) |
| `build` | `package.json`, lock file, toolchain, `.editorconfig`, `.prettierrc` |
| `ci` | `.github/` |

Escopo é em português, minúsculo, com hífens quando composto, nunca caractere
especial nem espaço.

---

## 3. Exemplos

### Corretos

```text
feat(cenas): criar cena pelo formulário com validação de campos

fix(quadro): impedir mover cena para etapa não adjacente

perf(quadro): paginar cada coluna e buscar só a página visível

refactor(dominio): extrair `Result` e os erros tipados do reducer

test(quadro): adicionar teste de reversão de movimento rejeitado

docs(padronizacao): escrever BUILD.md

build(build): fixar Node 26 e o pnpm no package.json

chore(build): atualizar o pnpm-lock.yaml

fix(api)!: enviar PATCH em vez de PUT ao mover a cena

O PUT substituía o registro inteiro e apagava campos que o formulário
não conhecia. O PATCH altera só `step`, e a resposta passa a ser lida
como `unknown` e validada.

BREAKING CHANGE: o servidor de desenvolvimento precisa aceitar PATCH em
/scenes/:id; clientes que dependiam do PUT devem migrar

Refs: #7
```

### Proibidos

```text
# Idioma errado
feat(cenas): add scene creation

# Verbo não está no infinitivo
fix(quadro): corrige a ordem das cenas

# Sem escopo
feat: criar cena

# Escopo fora da tabela
fix(kanban): corrigir a ordem das cenas

# Muito vago — não diz o que mudou (nenhuma regra automática pega isto; a revisão pega)
fix(quadro): corrigir bug

# Com ponto final
fix(cenas): validar o título da cena.

# Tipo inventado
update(quadro): melhorar o arrastar

# BREAKING CHANGE no corpo, mas sem "!" no título
feat(api): trocar o formato da data

# Dois assuntos em um commit
feat(cenas): criar cena e extrair o log para a porta
```

---

## 4. Branches

```text
<tipo>/<descricao-kebab-case>
```

- **Mesmo vocabulário de tipos do commit** — o nome da branch já diz o tipo de
  mudança.
- **Minúsculo, com hífens**, curto e descritivo: sem caractere especial, sem nome
  de pessoa, sem data.
- **`main` é a única branch permanente** e **não recebe commit nem push direto**
  — a proteção de branch exige PR com o check `CI`
  ([`CICD.md`](../qualidade/CICD.md#2-gate-de-merge)).
- **A branch tem de estar atualizada com a `main`** antes de abrir o PR. Atrasada,
  atualiza-se com `git rebase origin/main`.
- **O histórico é linear.** Se o merge for por *squash*, o **título do PR** é a
  mensagem que vira histórico — por isso ele também é escrito no formato de commit
  ([seção 8](#8-pull-requests)).

```text
refactor/estrutura-em-camadas
fix/mover-cena-para-etapa-nao-adjacente
feat/criar-cena
test/reversao-de-movimento
docs/padronizacao
build/node-26-e-toolchain
```

---

## 5. Rodapés — Issues e Breaking Changes

Rodapé vem depois do corpo, separado por linha em branco:

| Rodapé | Quando usar |
|---|---|
| `Refs: #42` | A issue é contexto da mudança (formato **verificado pela revisão**) |
| `Closes #42` | O commit fecha a issue citada |
| `BREAKING CHANGE: <descrição em português>` | A mudança quebra quem consome o contrato ([`API.md`](../qualidade/API.md)) — **exige `!` no título** |

`BREAKING CHANGE` diz **o que quebra e o que o consumidor deve fazer**, em
português, porque aparece no changelog para humanos lerem.

**Aqui as quebras vêm de dois lugares**, e cada commit que as introduz leva `!` e
o rodapé:

- **Os dados:** `api.json` ganha `position` e `productionId` e perde `columnId` e
  `version`, e o `recordDate` vira `createdAt`, um instante do sistema, lido pelo tipo
  `Stamp` ([`API.md`](../qualidade/API.md)).
- **O contrato com o servidor:** o verbo de escrita passa de `PUT` (que substitui o
  registro) para `PATCH` (que o mescla), e a paginação passa a ser por coluna.

Mudança **só aditiva** (um campo novo opcional, um endpoint novo ao lado do antigo)
**não** leva `!`.

---

## 6. Commits Atômicos

- **Um commit = uma mudança lógica coerente.** A mensagem faz sentido isolada em
  `git log --oneline`.
- **Não misturar refatoração com funcionalidade** no mesmo commit — são revisões
  diferentes e revertíveis separadamente.
- **Cada commit passa `pnpm check`** ([`BUILD.md`](../qualidade/BUILD.md#8-comandos-padrão-e-artefatos-descartáveis))
  individualmente, não só o último da branch — é a condição de o `git bisect`
  achar a regressão em qualquer ponto.
- **O teste de contrato entra no mesmo commit da correção que o faz passar.** Os
  testes de contrato **falham** no código inicial
  ([`02-testes-baseline-e-contrato.md`](../../02-testes-baseline-e-contrato.md)); um
  commit que os trouxesse antes da correção deixaria a suíte vermelha. Os testes de
  **baseline**, que documentam o defeito, são removidos ou invertidos no mesmo
  commit.
- **O dado e o código que o usa vão no mesmo PR**, em commits próprios e ordenados
  (`api.json` e o adaptador, por exemplo).
- **Documentação da mudança vai no mesmo PR, em commit próprio** — descrever a
  mudança num PR seguinte é documentação que nasce defasada.
- **Mudança de comportamento vem com o teste que a cobre** no mesmo PR — a tabela
  da seção 14 de [`TESTES.md`](../qualidade/TESTES.md#14-testes-exigidos-pelos-outros-documentos)
  é o inventário.
- **Não se reescreve o histórico publicado**: `git push --force` não se usa. Um
  erro se corrige com **um commit novo**; o commit errado que **ainda não foi
  empurrado** é refeito com `git reset --soft HEAD~1`.
- **A ordem impõe-se pelas regras mais duras.** O `complexity: 2`, o
  `noUncheckedIndexedAccess` e a regra de **um export por arquivo** não passam no
  código inicial: o commit que os liga vem **depois** dos que limpam o código — ver
  [seção 11](#11-plano-de-commits-da-refatoração).

---

## 7. Verificações Antes do Push

A disciplina desta página é conferida por **comandos que qualquer pessoa roda**, e
o CI repete os mesmos ([`CICD.md`](../qualidade/CICD.md#1-pipeline-de-ci)). O fluxo
é **manual e em etapas separadas**:

```text
1. git checkout -b refactor/estrutura-em-camadas      # a branch vem antes de qualquer arquivo

2. # escreva a mensagem num arquivo (ex.: .commit-msg) e revise
   git add <arquivos>
   git commit -F .commit-msg

3. pnpm check                                          # verificação completa (abaixo)
   git push -u origin HEAD

4. # escreva o PR num arquivo (ex.: .pr-msg): título na 1ª linha, corpo no resto
   gh pr create --base main --title "$(head -n 1 .pr-msg)" --body "$(tail -n +3 .pr-msg)"
```

**A mensagem é escrita em arquivo, não inline** (`-m`, `--title` digitado): o
arquivo existe para ser **revisado** antes de qualquer ação — escrito, relido, só
então usado. Esses rascunhos são do clone de quem contribui: **não entram no
commit** (ex.: no `.git/info/exclude`).

### O que se confere antes do push

| Verificação | Comando |
|---|---|
| Tudo: tipos, lint, formatação, testes, build e conferência do artefato | `pnpm check` |
| Auditoria de dependências (precisa de rede) | `pnpm security` |
| Workflows, se mudou `.github/` | `actionlint .github/workflows/*.yml` |
| Formato do título (heurística) | ver abaixo |

**Antes do commit**, olhar o que vai nele:

- sem arquivo que nunca se versiona (`.env`, `.env.local`, `.env.production` — só
  `.env.development` e `.env.example` entram —, `*.pem`, `*.key`, `dist/`,
  `node_modules/`, `coverage/`, `*.tsbuildinfo`, `data/api.local.json`) e sem
  arquivo acima de 5 MB
- sem marcador de conflito (`<<<<<<<`, `>>>>>>>`, a linha exata `=======`)
- sem código de debug: `console.log`, `debugger`, `.only`, `.skip` (o lint já os
  acusa; conferir o que escapou de `// eslint-disable`)
- sem segredo no diff

**Na mensagem**, a expressão abaixo confere o **formato** (tipo, escopo, `!`
opcional, minúscula, sem ponto final) e o limite de 72 caracteres:

```bash
re='^(feat|fix|docs|style|refactor|perf|test|build|ci|chore)\([a-z-]+\)!?: [a-zà-ú].*[^.]$'
git log --pretty=%s origin/main..HEAD | while read -r t; do
  [[ $t =~ $re ]] && [ "$(printf %s "$t" | wc -m)" -le 72 ] || echo "ERRO  $t"
done
```

**Verificado**: com sete títulos (seis certos, um sem escopo), acusou só o sem
escopo.

### Ferramenta local de hooks (opcional, fora do repositório)

Quem preferir que estas verificações rodem sozinhas pode usar a ferramenta local
`tools/hooks` — um binário que instala os hooks `pre-commit`, `commit-msg` e `pre-push`
e os comandos `./push` e `./pr`. Ela **não é versionada** (a instalação a exclui por
`.git/info/exclude`) e **não substitui** o CI: repete os mesmos comandos do `pnpm`, e
acrescenta o que a mensagem exige — o formato, o escopo da lista fechada, o **idioma**
(a descrição em português, com identificadores em inglês entre crases; comentário e TSDoC
em português) e as seções do PR. Instalação e variáveis estão em `tools/hooks/README.md`.

### Regras e limites

- **O CI é o gate; esta verificação é o subconjunto rápido dele.** Rodar os
  comandos antes evita gastar uma execução em algo que se pegaria em segundos.
- **O que a mensagem tem de verificável, o revisor confere.** Duas coisas nenhuma
  regra decide: se a descrição **diz o que mudou** (`fix(quadro): corrigir bug`
  passa na expressão) e se o texto está **em português**. O **infinitivo** também
  **não** é conferido pela expressão acima: é item de revisão.
- **O escopo da expressão é `[a-z-]+`, e não a lista fechada.** Escopo fora da
  tabela da seção 2 passa na expressão e é recusado na revisão.
- **Bypass não é rotina.** `--no-verify` e `git push --force` não se usam; pular
  uma verificação é decisão registrada no PR.
- **A lista de escopos é uma só**: a tabela da seção 2. **Escopo novo entra nela, no
  mesmo PR.**
- **Conferir segredo à mão é só o óbvio**: não pega uma senha em texto comum — a
  regra de fundo é de [`SEGURANCA.md`](../qualidade/SEGURANCA.md#4-segredos--regra-curta).
- **Um `git revert` ou `git cherry-pick` gera a mensagem do Git**: **reescreva-a**
  no formato.

---

## 8. Pull Requests

O PR é a unidade de revisão; a branch é a unidade de trabalho. Quem o lê chega sem
nenhum contexto — é o que será lido antes do primeiro diff.

**O PR sai de um arquivo** (ex.: `.pr-msg`, título na primeira linha e corpo no
resto), revisado antes de abrir, e segue o template abaixo. O revisor confere o
template; nada o valida automaticamente.

**Título** (primeira linha do arquivo): segue o formato de commit —
`tipo(escopo): descrição` (até 72 caracteres, mesmas regras da seção 1). Em
*squash*, o título **é** a mensagem do histórico.

**Corpo:** quatro seções obrigatórias e **duas condicionais**, nesta ordem:

| Seção | A pergunta que responde | Exigência |
|---|---|---|
| `## Motivação` | Por que este PR existe? — o problema, não a solução | **sempre**; prosa, não lista |
| `## Mudanças` | O que passou a ser verdade? | **sempre**; ao menos um item de lista |
| `## Contrato da API` | O que mudou para quem consome? | **condicional** (só quando toca `api` ou os dados); se presente, ao menos um item |
| `## Testes` | Qual é a prova? | **sempre**; ao menos um item de **checklist** (`- [x]`) |
| `## Fora de escopo e riscos` | O que **não** foi feito, e por quê? | **condicional** (aqui: quando houver); se presente, ao menos um item |
| `## Commits` | De onde vem cada parte? | **sempre**; ao menos um item |

- **Motivação** é prosa, não lista: o problema concreto, o contexto em que
  aparece e a decisão que guiou a mudança, com o motivo. Solução descrita sem
  problema não é motivação.
- **Mudanças** é lista no infinitivo, com itens verificáveis no diff — inclui
  documentação e testes, porque também são mudança.
- **Contrato da API** é em lista de `campo: valor`, não tabela
  ([seção 10](#10-mensagens-em-markdown--leitura-em-qualquer-dispositivo)).
- **Testes** é **evidência, não afirmação**: comando executado e resultado
  (`pnpm check`, com Node 26), contagem de testes, cada commit testado
  isoladamente, e — para correção de defeito — o teste de contrato que **falhava
  antes** e passa agora. Checkbox marcado sem prova é documentação decorativa.
- **Fora de escopo e riscos** traz o que ficou de fora e o que a mudança pode
  quebrar (por exemplo: a auditoria de dependências, o tamanho do pacote, o que
  não foi verificado em navegador real). **Declarar o risco mostra que ele foi
  identificado; omiti-lo é o que a revisão deveria penalizar.**
- **Commits** lista hash abreviado e mensagem de cada commit
  (`git log main..HEAD --oneline`), **agrupados por natureza** em subtítulos `###`,
  nesta ordem: `### Código de produção`, `### Testes`, `### Documentação` (só os que
  existirem). Dentro do grupo, ordem cronológica. Nunca agrupar por tema do assunto
  e nunca uma lista única, mesmo com poucos commits.
- **`Refs: #NNN`** no fim do corpo, se houver issue, no mesmo formato da seção 5.

Exemplo de descrição de PR (valores **ilustrativos**):

```text
fix(quadro): impedir mover cena para etapa não adjacente

## Motivação

O reducer aceitava qualquer etapa de destino: arrastar uma cena da
etapa 1 para a 5 a gravava sem passar pelas intermediárias, e o
servidor não recusava. A regra "só avança uma etapa" não existia em
lugar nenhum.

A regra passa a morar em `canMove`, no domínio, e o movimento recusado
é revertido na tela sem desfazer as outras operações pendentes.

## Mudanças

- Extrair `canMove` e `nextStepsOf` para o domínio
- Recusar o movimento com `SFL-RUL-QDR-001` antes de chamar o servidor
- Reverter só a operação recusada no estado do quadro
- Remover o teste de baseline que documentava o defeito

## Contrato da API

- verbo de escrita: PUT para PATCH em /scenes/:id
- campo alterado: apenas `step`

## Testes

- [x] `pnpm check` (Node 26): 0 falhas, 0 avisos
- [x] teste de contrato `reducer.contract` falhava antes e passa agora
- [x] cada commit testado isoladamente antes do seguinte

## Fora de escopo e riscos

- sem teste em navegador real: o arrastar foi coberto por teclado
- o servidor de desenvolvimento não detecta conflito entre abas

## Commits

### Código de produção

- `a1b2c3d` refactor(dominio): extrair canMove e nextStepsOf
- `b2c3d4e` fix(quadro): impedir mover cena para etapa não adjacente

### Testes

- `c3d4e5f` test(quadro): provar que o movimento não adjacente é recusado
```

**Gate** (o check `CI` + isto, localmente):

- **Check `CI` verde** e `pnpm check` completo com Node 26, no commit exato
  entregue, **registrado na seção Testes**
- **Checklist de conformidade** preenchido
- **Documento vivo alterado junto da mudança que o exigiu**
  ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#este-documento-é-vivo))

---

## 9. Changelog

**Aqui não há release nem ferramenta de changelog** (seria dependência de build):
o changelog é **um comando** sobre o histórico, que só presta se as mensagens
forem boas.

```bash
# mudanças percebidas por quem usa: funcionalidade, correção e desempenho
git log --pretty='- %s (%h)' --extended-regexp --grep='^(feat|fix|perf)(\(|!)'

# mudanças quebradoras, em destaque (o "!" no título e o rodapé andam juntos)
git log --pretty='- %s (%h)' --extended-regexp --grep='^[a-z]+\([a-z-]+\)!:'
```

**Verificado** num repositório descartável com sete commits: o primeiro comando
listou só os três `feat`/`fix`/`perf`; o segundo, só o commit com `!`.

| Tipo | O que vira no changelog |
|---|---|
| `feat` | Funcionalidade nova |
| `fix` | Correção |
| `perf` | Melhoria de desempenho |
| `!` no título (`BREAKING CHANGE`) | Mudança quebradora, em destaque |
| `docs`, `test`, `refactor`, `style`, `ci`, `build`, `chore` | Não entram: histórico técnico |

**Consequência:** mensagem vaga vira entrada inútil. A qualidade da lista é a
qualidade do histórico — e um changelog escrito à mão em paralelo **diverge** dos
commits, virando a segunda fonte de verdade do que mudou.

---

## 10. Mensagens em Markdown — Leitura em Qualquer Dispositivo

Mensagem de commit e corpo de PR são documentos lidos em **pelo menos três
lugares**: terminal monoespaçado (`git log`), web desktop e aplicativo mobile —
este com viewport estreito e renderização restrita. **O formato é definido pelo
cliente mais restrito**: o que se lê num celular de 360 px e num terminal de 80
colunas lê-se bem no desktop; o inverso não vale.

> **Estas regras não são impostas por ferramenta** — renderização não é coisa que
> regex decida. Valem como item de revisão do PR, onde a mensagem aparece já
> renderizada.

**Regras:**

- **Quebra manual a ~72 colunas em todo o corpo**, não só na primeira linha.
  **Medido** em três PRs mesclados por *squash* com o corpo padrão: o corpo do PR
  tinha linhas de até 82 e 83 colunas (e uma de 244), e a mensagem do commit no
  histórico saiu com **no máximo 72**, com a palavra que passou da margem
  empurrada para uma linha curta e órfã. Quem recompõe a mensagem é o GitHub; a
  configuração de lint do repositório não tem como interferir.
- **Lista antes de parágrafo denso** — uma ideia por item; aninhamento no máximo
  2 níveis.
- **Nada de tabela Markdown na mensagem** — em tela estreita vira rolagem
  horizontal. Informação tabular vira lista de `campo: valor`. (Na documentação da
  suíte a tabela é bem-vinda; o alvo desta regra é a mensagem.)
- **HTML embutido não** (`<br>`, `<details>`, `<img>`).
- **Headings só `##` e `###`, e só no corpo do PR** — o corpo de commit é curto por
  definição e não precisa de heading.
- **Caminho é texto, não link, em mensagem de commit** (`API.md`, `package.json`
  entre crases); link `[texto](url)` só no corpo de PR.
- **Código em bloco com linguagem declarada e linha curta** (`ts`, `bash`);
  comando extenso quebra com continuação (`\`).

```text
# ERRADO — tabela e HTML: o celular rola, o terminal não entende
| Campo | Valor | Observação |
|-------|-------|------------|
| taxa  | 42    | ver issue  |

# CORRETO — a mesma informação cabe em 360 px e num terminal de 80
Resultado dos testes (7 commits, 0 falhas):

- `pnpm check`: 58 testes, 0 falhas
- teste manual: cena movida da etapa 2 para a 3 e revertida ao recusar
```

---

## 11. Plano de Commits da Refatoração

A refatoração é grande; sem um plano, ela vira um commit único de "refatorar
tudo". A ordem abaixo cumpre a [seção 6](#6-commits-atômicos): **cada commit passa
`pnpm check`**, e o que quebra o código inicial (as regras mais duras) entra
**depois** de o código estar limpo.

1. `docs(padronizacao): escrever a suíte de padronização`
2. `build(build): subir a toolchain para Node 26, Vite 8 e TypeScript 6`
   — só configuração (a lista de [`BUILD.md`](../qualidade/BUILD.md#11-alterações-exatas-na-configuração));
   **sem** as flags estritas ainda
3. `style(build): formatar o código com uma única fonte de estilo`
   — **só** `prettier --write`, nenhuma mudança de comportamento
4. `test(testes): migrar os testes para tests/ e adicionar os de arquitetura`
   — os testes de arquitetura entram **sem** `oneExportPerFile` e `noBarrels`
   (o código ainda não os cumpre)
5. `refactor(dominio): extrair Result, regras e tipos de valor`
6. `feat(dominio): modelar etapas e a regra de movimento` — a regra do enunciado vira
   teste
7. `refactor(aplicacao): extrair casos de uso e portas`
8. `refactor(infraestrutura): extrair o adaptador HTTP com pipeline de requisição`
9. `fix(api)!: trocar PUT por PATCH e ler as respostas como unknown`
   — a primeira quebra de contrato, com `!` e `BREAKING CHANGE:`
10. `fix(quadro): …` — **um commit por defeito** do README, cada um com o teste de
    contrato que o prova (seção 6)
11. `feat(cenas): criar cena` e `feat(quadro): reordenar dentro da coluna`
12. `perf(quadro): paginar por coluna e isolar a renderização`
13. `feat(observabilidade): adicionar a porta de log e o diagnóstico`
14. `feat(seguranca): enviar cabeçalhos e validar o artefato`
15. `feat(acessibilidade): …` — rótulos, foco, teclado, alternativas ao arrastar
16. `refactor(apresentacao): dividir em um componente por arquivo`
    — **depois** dos defeitos corrigidos, para o diff de cada correção ser pequeno
17. `build(build): ligar as flags estritas, complexity e a granularidade`
    — **último código**: agora o código está limpo e `oneExportPerFile`, `noBarrels`,
    `complexity: 2`, `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` passam
18. `docs(docs): atualizar o README e escrever docs/DESAFIO.md`

> **Este plano é uma proposta, não um contrato.** A ordem pode mudar — a **regra**
> não: todo commit passa `pnpm check`, e nenhum mistura refatoração com
> funcionalidade.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| `git commit -m "..."` com texto não revisado | escrever a mensagem em arquivo e `git commit -F` (seção 7) |
| PR aberto com título e corpo digitados no comando | título e corpo vêm de um arquivo revisado (seção 8) |
| `git push --force`, `--no-verify`, `--amend` em commit já publicado | erro se corrige com commit novo (seções 6 e 7) |
| Descrição em inglês, particípio ou 3ª pessoa | Português no infinitivo (seção 1) |
| Sem escopo, ou escopo fora da tabela (`kanban`) | Escopo da tabela; área nova entra no mesmo PR (seção 2) |
| Tipo inventado (`update`, `hotfix`, `wip`) | Os dez tipos da tabela (seção 1) |
| `fix(quadro): corrigir bug` | Dizer o que mudou — nenhuma regra automática pega isto (seção 7) |
| Primeira linha > 72 caracteres ou com ponto final | Até 72, sem ponto (seção 1) |
| `BREAKING CHANGE:` no corpo sem `!` no título | Os dois juntos (seção 1) |
| Refatoração e funcionalidade no mesmo commit | Commits atômicos, cada um verde (seção 6) |
| Commit que quebra `pnpm check` "para consertar no próximo" | Cada commit passa (seção 6) |
| Teste de contrato num commit anterior à correção | No mesmo commit da correção (seção 6) |
| Regras duras ligadas antes de o código estar limpo | Depois de limpar (seção 11) |
| Dado (`api.json`) num PR, código que o usa em outro | Mesmo PR, commits ordenados (seção 6) |
| Arquivos de rascunho da mensagem indo para o commit | excluir no clone (ex.: `.git/info/exclude`) (seção 7) |
| Pular uma verificação sem avisar | Declarar no PR (seção 7) |
| Escopo novo usado sem entrar na tabela | Tabela atualizada no mesmo PR (seção 2) |
| Título de PR fora do formato de commit | `tipo(escopo): descrição` (seção 8) |
| Corpo de PR que só resume o diff | Motivação em prosa, com o problema (seção 8) |
| Itens de Testes marcados sem evidência | Comando, contagem, observação (seção 8) |
| PR que omite o que ficou de fora | `## Fora de escopo e riscos` (seção 8) |
| Mudança de contrato sem `!` e `BREAKING CHANGE` | Os dois no commit que a introduz (seção 5) |
| Changelog escrito à mão | `git log` filtrado por tipo (seção 9) |
| Tabela Markdown ou HTML na mensagem | Lista de `campo: valor` (seção 10) |
| Link `[texto](url)` em mensagem de commit | Caminho como texto; link só no PR (seção 10) |

---

## Checklist

Antes de commitar ou abrir o PR:

- [ ] A mensagem foi escrita em arquivo, revisada, e o commit saiu com `git commit -F`?
- [ ] Tipo válido e escopo presente, da tabela da seção 2?
- [ ] Descrição em português, no infinitivo, minúscula, sem ponto final, ≤ 72 caracteres?
- [ ] A descrição diz **o que mudou** (coisa que nenhuma regra automática confere)?
- [ ] O commit é atômico — um motivo só — e passa `pnpm check` sozinho?
- [ ] Dado, código, documentação e teste da mudança estão no mesmo PR?
- [ ] A branch segue `tipo/descricao-kebab-case`, **não** é a `main` e está atualizada com ela?
- [ ] Mudança de contrato leva `!` no título **e** `BREAKING CHANGE:` com o que o consumidor deve fazer?
- [ ] As verificações da seção 7 passaram antes do push (e, se alguma foi pulada, isso está declarado no PR)?
- [ ] O PR tem Motivação, Mudanças, Testes e Commits — e, quando cabe, Contrato da API e Fora de escopo e riscos?
- [ ] Itens de teste marcados trazem prova (comando verde com Node 26, contagem), não só "ok"?
- [ ] Corpo com quebra a ~72 colunas, listas em vez de tabelas e sem HTML?
- [ ] Escopo novo entrou na tabela da seção 2?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Conventional Commits em português, escopos deste projeto | histórico livre | changelog útil e histórico legível |
| Mensagem **em arquivo**, revisada antes de usar; sem `--amend` nem `--force` em histórico publicado | `-m` livre | revisar antes de agir; histórico não reescrito |
| Verificação com `pnpm check` e uma expressão de formato; hooks locais **só** na ferramenta `tools/hooks`, não versionada | `commitlint` e `husky` no repositório | dependência e *hook* de instalação a mais para quem clona; o CI repete os mesmos comandos |
| `!` no título **e** `BREAKING CHANGE:` no corpo, consistentes | só o rodapé | as ferramentas de changelog procuram o `!` |
| Infinitivo e escopo da lista fechada **não** conferidos por expressão | validar por dicionário | regex não resolve gramática, e o falso positivo é barato; a revisão fecha o resto |
| Título contado em **caracteres**, não bytes | bytes | `ã` e `ç` ocupam 2 bytes e reprovariam títulos de 70 caracteres |
| Teste de contrato no commit da correção | todos os testes de contrato no início | cada commit tem de passar `pnpm check`; os de contrato falham até a correção |
| Sem `release/`, com escopo `ci` | incluir release | não há release; o pipeline existe |
| Changelog por `git log` | ferramenta de changelog | ferramenta seria dependência de build |
| Fluxo descrito sem presumir o remoto | descrever um fluxo de duas etapas | o projeto está sem `.git`; o remoto original não é tocado |

---

**[Observabilidade ←](OBSERVABILIDADE.md)**
