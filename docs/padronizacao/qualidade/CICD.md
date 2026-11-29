[← Índice](../../PADRONIZACAO_INDEX.md) · [← BUILD.md](BUILD.md) · [Próximo: COMMITS.md](../runtime/COMMITS.md)

# CI/CD — GitHub Actions / pnpm / Node 26

> **Escopo**: o pipeline de integração contínua do projeto, em **GitHub
> Actions**: fluxos reutilizáveis (`_*.yml`), um job-gate `CI` e os mesmos comandos
> do ambiente local. **Não há publicação** (seção 3). Ver
> [Premissas do Pipeline](#premissas-do-pipeline).
>
> **Nota sobre o que foi verificado**: o esboço da seção 1 (cinco arquivos de
> workflow) **passa no `actionlint`**. O que **não** foi verificado: a execução em
> um repositório real — os workflows ainda **não existem** em `.github/`; este
> documento é o contrato para criá-los (e o primeiro PR que os criar registra a
> primeira execução). Os SHAs das ações são conferidos **ao criar** os arquivos
> (seção 5), e por isso o esboço usa um SHA de preenchimento.

Define o pipeline de integração contínua, o gate de merge, a configuração do
GitHub que **não** fica no repositório, a publicação — que **não existe** — e o
contrato de implantação para o futuro.

---

## Premissas do Pipeline

| Tema | Regra neste projeto |
|---|---|
| Plataforma | GitHub Actions, com *runner* **self-hosted em container** (`tools/runner`, rótulos `[self-hosted, linux, x64, arch]`) |
| Estrutura | `ci.yml` + `_*.yml` reutilizáveis + gate `CI` |
| Comandos | **os mesmos do local** ([`BUILD.md`](BUILD.md#8-comandos-padrão-e-artefatos-descartáveis)): nenhum "modo CI" |
| Node e pnpm | **da imagem do *runner*** (Node 26, pnpm 10.34.9 exato), **conferidos** contra `.nvmrc` e `packageManager` em cada trilha ([`BUILD.md`](BUILD.md#1-build-autocontido-no-repositório)) |
| Gatilho | `pull_request` → `main` |
| Segredos de execução | **nenhum** para build, testes e auditoria. Só o job `auto-aprovar` usa credencial (`CLIENT_ID` e `APP_PRIVATE_KEY` de um App do GitHub, cadastrados **no fork**) |
| Teste de navegador real | **Playwright** com o Chromium da imagem do *runner* (`CHROMIUM_PATH`, sem `--no-sandbox` fora do container), como trilha própria no `needs:` ([`TESTES.md`](TESTES.md)) |
| `taggear` e `release` | **não incluídos** — não há release (seção 3) |
| Matriz | **uma** combinação: Node 26 + Linux |

---

## 1. Pipeline de CI

```text
detectar ──► (filtra por caminho)
qualidade ────┐
testes ───────┤
navegador ────┤
artefato ─────┼──► CI (gate)
seguranca ────┤
editorconfig ─┤
markdownlint ─┘
```

As trilhas são **independentes** e rodam em paralelo: o gate exige todas. Cada uma
prepara o ambiente (ação local `preparar`: confere Node e pnpm e instala a partir do
lock) e roda **um** conjunto de comandos. As duas de higiene não usam Node nem pnpm.

| Arquivo | Papel | Comandos |
|---|---|---|
| `ci.yml` | gatilho, `concurrency`, **gate `CI`**, `auto-aprovar` | — |
| `_detectar.yml` | filtro de caminhos (`tem_codigo`, `tem_md`) | `dorny/paths-filter` |
| `_qualidade.yml` | tipos, lint, formatação e listas de ignore | `pnpm typecheck && pnpm lint && pnpm format:check && node scripts/checkIgnores.mjs` |
| `_testes.yml` | suíte inteira (inclui os testes de arquitetura) | `pnpm test` |
| `_navegador.yml` | testes em navegador real (Chromium da imagem) | `pnpm test:browser` |
| `_artefato.yml` | gera e confere o `dist/` | `pnpm build && pnpm check:build` |
| `_seguranca.yml` | auditoria de dependências (**precisa de rede**) | `pnpm security` |
| `_editorconfig.yml` | quebra de linha, espaços no fim, codificação | `editorconfig-checker -config .ecrc` |
| `_markdownlint.yml` | Markdown da documentação | `markdownlint-cli2 "**/*.md"` |
| `actions/preparar` | ação **local** (não é de terceiros): confere versões e instala | — |
| `.github/CODEOWNERS` | quem aprova cada caminho | — |

**Por que trilhas separadas e não uma só rodando `pnpm check`:** o `pnpm check` é o
comando **local** (uma máquina, uma sequência). No CI, trilhas paralelas dão
**o resultado de cada uma ao mesmo tempo** — um erro de formatação não esconde uma
falha de teste, e a de segurança, que depende de rede, falha **sozinha** quando o
registro está fora do ar.

```yaml
# .github/workflows/ci.yml (esboço verificado com actionlint)
name: CI
on:
  pull_request:
    branches: [main]
concurrency:
  group: ci-${{ github.event.pull_request.number }}
  cancel-in-progress: true
permissions:
  contents: read
jobs:
  qualidade: { uses: ./.github/workflows/_qualidade.yml }
  testes:    { uses: ./.github/workflows/_testes.yml }
  # … navegador, artefato, seguranca, editorconfig e markdownlint, no mesmo formato
  sucesso:
    name: CI
    if: always()
    needs: [qualidade, testes, navegador, artefato, seguranca, editorconfig, markdownlint]
    runs-on: [self-hosted, linux, x64, arch]
    steps:
      - name: Conferir o resultado das trilhas
        env:
          RESULTADOS: ${{ join(needs.*.result, ' ') }}
        run: |
          for resultado in $RESULTADOS; do
            [ "$resultado" = "success" ] || { echo "trilha terminou em: $resultado"; exit 1; }
          done
```

```yaml
# .github/workflows/_testes.yml (esboço verificado com actionlint; as demais
# trilhas mudam só o último passo)
name: testes
on: { workflow_call: }
permissions:
  contents: read
jobs:
  testes:
    runs-on: [self-hosted, linux, x64, arch]
    timeout-minutes: 15
    steps:
      - uses: actions/checkout@<SHA> # vX
      # confere Node e pnpm contra .nvmrc e packageManager e instala (.github/actions/preparar)
      - uses: ./.github/actions/preparar
      - run: pnpm test
```

### Regras

- **Os mesmos comandos do local.** Se um passo do CI não roda no notebook, o
  pipeline está errado, e não o notebook.
- **O CI não tem versão própria de Node nem de pnpm.** A imagem do *runner* traz
  o Node 26 e o pnpm 10.34.9; cada trilha **confere** que são os do `.nvmrc` e do
  `packageManager`, e falha com a instrução se divergirem — a imagem é refeita
  (`tools/runner`) no mesmo PR que muda uma das versões. **Verificado:** sem
  `manage-package-manager-versions=false` (que a imagem define), o pnpm 10 baixaria
  a versão do `packageManager` e a conferência nunca falharia. Duas fontes de versão sem
  conferência seriam duas versões.
- **O gate aceita `success` e `skipped`.** O job `detectar` filtra os caminhos
  (`tem_codigo`, `tem_md`) e as trilhas sem mudança relevante terminam `skipped`.
  Para que `skipped` não esconda mudança de configuração, o filtro `codigo` inclui
  `package.json`, o lock, `tsconfig*`, as configurações de ferramenta, `.nvmrc` e
  **`.github/**`**: mexer no toolchain ou no CI roda tudo. O `detectar` está no
  `needs:` do gate, porque, se ele falhar, as trilhas dependentes ficam `skipped`
  e o gate precisa enxergar a falha. EditorConfig roda sempre.
- **Auto-aprovação só do mantenedor, depois do gate.** O job `auto-aprovar` aprova
  e mescla (`--squash --delete-branch --admin`) o PR do mantenedor quando o `CI`
  passa, com o token de um App (não o `GITHUB_TOKEN`). Vale para o PR da branch
  para a `main` **do fork**; o PR final para o repositório do enunciado é
  revisado por quem o recebe. É o único job com `contents: write` e
  `pull-requests: write`, e os *secrets* ficam só no fork.
- **Nenhum passo é pulado por "estar quebrado"**; nada de `.skip` nem `.only`
  (o `noFocusedTests` o impede — [`BUILD.md`](BUILD.md#9-formatação-e-análise-estática)).
- **`concurrency` cancela a execução anterior do mesmo PR.**
- **`timeout-minutes` em todo job**: um teste preso não ocupa o *runner* por horas.
- **Passo novo entra no mesmo PR que o implementa**, com este documento atualizado.
- **A auditoria nunca entra em `pnpm test`** (que é autocontido): ela é a trilha
  `seguranca`, e é a **única** que precisa de rede depois da instalação.

---

## 2. Gate de Merge

```text
branch ──PR──► main
        (CI + aprovação do dono do caminho)
```

Nenhum PR é mesclado sem o status check **`CI`** em `success`, a aprovação do dono
do caminho (`CODEOWNERS`) e título e mensagem no formato de
[`COMMITS.md`](../runtime/COMMITS.md).

**O job-gate `CI`** é o **único** status check obrigatório: roda sempre
(`if: always()`) e falha se qualquer trilha não terminou em `success`. **Trilha nova
só precisa entrar no `needs:` do gate** — e é o que impede o erro clássico de criar
a trilha e esquecer de torná-la obrigatória.

### Configuração do GitHub (à mão, **não** fica no repositório)

Em **Settings → Branches → `main`**:

- Require a pull request before merging
- **Require review from Code Owners** (sem isto o `CODEOWNERS` não tem efeito)
- Require status checks to pass → **`CI`** (e só ele)
- Do not allow bypassing

Em **Settings → Actions → General**: permissões padrão do `GITHUB_TOKEN` em
**somente leitura**, e *workflows* de PR de contribuidor externo **aguardando
aprovação**.

### Regras do gate

- **Verde e aprovação são conjuntos.**
- **`main` não recebe commit nem push direto.**
- **Mudança de comportamento sem teste não passa**
  ([`TESTES.md`](TESTES.md#8-cobertura-mínima)); mudança de contrato sem teste de
  contrato também ([`API.md`](API.md#12-contrato-e-testes-de-contrato)).
- **Limite conhecido:** o CI não valida o **título** do PR; se o merge for por
  *squash*, o título vira a mensagem do commit. A conferência do formato é de quem
  abre e de quem revisa.
- **O gate vale para quem tem o repositório remoto.** Este projeto vive hoje **sem
  `.git`**; o fluxo acima descreve o contrato para quando houver um repositório,
  sem presumir qual.

---

## 3. Publicação — Não Existe

Workflows de tag e de release **não foram incluídos**
([`DECISOES.md`](../fundamentos/DECISOES.md)):

- Não há release nem consumidor por distribuição: o artefato é um `dist/` estático
  ([`BUILD.md`](BUILD.md#2-artefato-dist)).
- A versão tem fonte única (`version` do `package.json`); a tag `vX.Y.Z`, se
  existir, deriva dela ([`BUILD.md`](BUILD.md#3-versão-e-configuração-de-build)).
- O changelog é um comando ([`COMMITS.md`](../runtime/COMMITS.md)).
- Para incluir depois: um workflow que, no push de `main` que muda `version`, cria a
  tag, e outro que, na tag, roda `pnpm build` e anexa o `dist/` compactado ao release
  — no mesmo PR que revoga esta seção.

---

## 4. Implantação — Contrato Para o Futuro

Hoje o aplicativo roda com `pnpm dev` contra um `json-server` local. **Se** um dia
houver implantação:

1. **Construir com a URL da API do destino**, e só com ela:
   `VITE_API_URL=https://… pnpm build`. É a **única** coisa que muda de um ambiente
   para outro ([`BUILD.md`](BUILD.md#3-versão-e-configuração-de-build)).
2. **`pnpm check:build` no mesmo ambiente**: confere a URL embutida, a ausência de
   script em linha e de `.map` no que será servido.
3. **Publicar `dist/` e mover os mapas** para um local privado por versão
   ([`BUILD.md`](BUILD.md#2-artefato-dist)).
4. **Servir com os cabeçalhos** de [`SEGURANCA.md`](SEGURANCA.md#6-cabeçalhos-de-segurança):
   `index.html` sem cache; `assets/` com cache longo e imutável.
5. **Aceitação:** abrir o aplicativo e ver as colunas carregarem (a API responde).
   Não carregou: **reverte**.

**Segredos:** nada real no pacote nem no repositório — `VITE_*` é público
([`SEGURANCA.md`](SEGURANCA.md#4-segredos--regra-curta)).

**Rollback:** publica-se o `dist/` anterior (estático, sem estado). Atenção: os
nomes com *hash* fazem o navegador de quem já abriu o aplicativo buscar o `index.html`
novo — por isso ele não pode ter cache.

---

## 5. Segredos, *Runner* e Ambiente do Pipeline

- **Build, testes e auditoria não precisam de segredo.** O registro de pacotes é
  público e a API dos testes de integração é um `json-server` **em processo**
  ([`TESTES.md`](TESTES.md#3-tipos-de-teste)).
- **O *runner* é self-hosted, em container** (`tools/runner`: Dockerfile, compose e
  README, locais e fora do commit). A imagem traz **só** o que o CI usa: Node 26,
  pnpm 10.34.9 exato, `editorconfig-checker`, `markdownlint-cli2`, `actionlint` e o
  binário do *runner* (conferido por SHA-256). **Verificado:** o Arch entrega o
  `nodejs` 26.13.1, e o pacote `pnpm` do Arch é a série 12, por isso o pnpm entra
  por `npm install --global` com versão exata.
- **Risco declarado: o *runner* **não é efêmero**.** O `_work` e o armazém do pnpm
  persistem entre jobs, e um PR de terceiro executaria código **neste container**.
  Mitigação: repositório **privado**, ou aprovação obrigatória para PR de
  colaborador externo (Settings → Actions → General); o container não roda como
  `root`, e não monta o *socket* do Docker.
- **O token de registro vale 1 hora** e fica fora do repositório (`.env`).
- **Permissões:** `contents: read` no topo de **todo** workflow; nenhuma trilha
  precisa de escrita.

### Ações de terceiros — fixadas por SHA

| Ação | Uso |
|---|---|
| `actions/checkout` | todas as trilhas |

- **Fixadas por SHA de commit**, com a tag em comentário (`# v6`): a tag é móvel, o
  SHA não. **Os SHAs são conferidos contra as tags, na API do GitHub, ao criar os
  arquivos** — o esboço acima usa um SHA de preenchimento.
- **Poucas ações.** Hoje: `actions/checkout`, `dorny/paths-filter` (filtro de caminhos) e `actions/create-github-app-token` (token do App, só no `auto-aprovar`). Cada ação de terceiro é código que roda com o *token* do job:
  entra pelos mesmos critérios das dependências
  ([`SEGURANCA.md`](SEGURANCA.md#9-cadeia-de-suprimentos)), e o que se resolve com
  um comando (`pnpm`) **não** vira ação.
- **Sem cache de ação.** O armazém de conteúdo do pnpm é um **volume** do *runner*
  (`studio-flow-pnpm`): os pacotes são verificados por soma de integridade, e o
  `--frozen-lockfile` continua sendo a verdade — o cache acelera, não decide.
- **Atualizar uma ação é um commit** que troca o SHA e o comentário.

---

## 6. Verificação Local Antes do Push

O CI **não substitui** a verificação local, que evita gastar uma execução em algo
que os mesmos comandos pegariam em segundos: **`pnpm check`**
([`BUILD.md`](BUILD.md#8-comandos-padrão-e-artefatos-descartáveis)) e, ao mexer em
`.github/`, **`actionlint`** (**verificado**: está disponível na máquina de
desenvolvimento).

- **A verificação local é o subconjunto rápido do CI**: o `pnpm check` não inclui a
  auditoria (`pnpm security`), que precisa de rede. A ferramenta local `tools/hooks`
  ([`COMMITS.md`](../runtime/COMMITS.md#ferramenta-local-de-hooks-opcional-fora-do-repositório))
  roda estes mesmos comandos nos hooks do git e no `./push`, sem versioná-la.
- **O CI cobre o que a verificação local não garante** — ela depende de quem a
  roda, e um clone que a pula passa por qualquer commit.
- Nenhuma das duas substitui revisão humana; *bypass* é decisão registrada.

---

## 7. Onde Fica Cada Coisa

```text
.github/
├── CODEOWNERS
└── workflows/
    ├── ci.yml
    └── _qualidade.yml  _testes.yml  _artefato.yml  _seguranca.yml

.nvmrc · .npmrc · .editorconfig · .prettierrc     # versionados — o CI os lê
scripts/checkBuild.mjs                            # chamado por `pnpm check:build`
```

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| CI no GitHub Actions, com fluxos reutilizáveis e gate `CI` | pipeline único; sem CI | cada trilha tem uma responsabilidade, e um status check cobre todas |
| *Runner* **self-hosted em container** (`tools/runner`) | *runner* hospedado pelo GitHub (`ubuntu-latest`) | ferramentas e versões fixadas pela imagem, sem baixar Node a cada job; o risco (não efêmero, código de PR no container) é declarado e mitigado na seção 5 |
| Trilhas paralelas | uma trilha com `pnpm check` | resultado de cada uma ao mesmo tempo; a auditoria, que usa rede, falha sozinha |
| **Filtro de paths** (`detectar`) | rodar tudo sempre | economiza o *runner* único; o filtro inclui configuração e CI para `skipped` não esconder o que quebra o build |
| **Auto-aprovação do mantenedor** | merge manual | ciclo completo no fork; restrita ao autor mantenedor e ao gate verde |
| Node e pnpm **na imagem**, conferidos contra `.nvmrc` e `packageManager` | `actions/setup-node`; `pnpm/action-setup`; `npm i -g` em cada job | duas ações a menos e nenhum download por job; a conferência impede a imagem de divergir do repositório |
| Ações fixadas por SHA, só `checkout` | tag móvel; mais ações | a revisão vê a troca; menos código de terceiro com o *token* |
| Sem `taggear` e `release` | incluí-los | não há release nem consumidor |
| Armazém do pnpm num volume do *runner* | `cache: pnpm` de ação | sem ação de terceiro; o lock file e a soma de integridade continuam mandando |
| Sem trilha de navegador real | só jsdom | decisão tomada: o Playwright entra como trilha própria no `needs:` ([`TESTES.md`](TESTES.md)); a imagem já traz o Chromium |
| Auditoria no CI e **fora** de `pnpm test` | dentro da suíte | precisa de rede; a suíte é autocontida |

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Vários status checks obrigatórios | Um só: o gate `CI` |
| Trilha nova fora do `needs:` do gate | Entra no `needs:` |
| Aceitar `skipped` sem o filtro que o justifique | Filtro cobrindo configuração e `.github/**`, com `detectar` no `needs:` |
| `auto-aprovar` para autor que não é o mantenedor | Condição do login do mantenedor |
| Versão do Node ou do pnpm escrita no workflow | `.nvmrc` e `packageManager` |
| Passo de CI que não roda localmente | Mesmo comando nos dois |
| `@Disabled`/`.skip` para "destravar" o PR | Corrigir ou remover com justificativa |
| Ação por tag móvel (`@v6`) | SHA do commit, tag em comentário |
| Ação de terceiro para o que um comando resolve | O comando |
| `permissions` amplas, ou omitidas | `contents: read` em todo workflow |
| Job sem `timeout-minutes` | Limite explícito |
| *Runner* self-hosted com repositório público sem aprovação de PR externo | Repositório privado, ou aprovação obrigatória (seção 5) |
| Segredo para build ou teste | Nenhum: se pediu, é sinal de dependência oculta |
| `CODEOWNERS` sem "Require review from Code Owners" | Habilitar na proteção de branch |
| Push direto na `main` | Só PR mesclado |

---

## Checklist

- [ ] `pnpm check` passou com Node 26 e pnpm 10 antes do push?
- [ ] O título e o corpo do PR seguem [`COMMITS.md`](../runtime/COMMITS.md)?
- [ ] Mudança de comportamento com teste; de contrato, com teste de contrato?
- [ ] **Ao mexer em `.github/`:** `actionlint` passa, ações por SHA conferido, `permissions` não cresceu?
- [ ] **Trilha nova:** entrou no `needs:` do gate, com `timeout-minutes`?
- [ ] O check `CI` e o *Code Owners* seguem obrigatórios na `main`?
- [ ] Nenhum passo do CI usa versão de Node ou de pnpm diferente do repositório?
- [ ] Este documento descreve o estado atual?

---

**[Mensagens de Commit →](../runtime/COMMITS.md)**
