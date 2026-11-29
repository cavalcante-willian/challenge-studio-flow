[← Índice](../../PADRONIZACAO_INDEX.md) · [← API.md](API.md)

# Build — Node / pnpm / Vite / TypeScript

> **Escopo**: o build de **TypeScript + Vite + pnpm**. A tese é que o build é
> autocontido no repositório, reprodutível, **falha em aviso** e **fixa a
> toolchain** em arquivos versionados. O artefato é uma **pasta de arquivos
> estáticos** (`dist/`), sem servidor próprio. Como não há restrição de
> dependência, o build **prefere as versões atuais** — mas cada versão é
> **fixada pelo que foi verificado**, e não pelo que é a mais nova. Ver
> [Premissas do Build](#premissas-do-build).
>
> **Nota sobre exemplos**: os comandos e trechos de configuração abaixo são
> ilustrativos — a regra normativa é o texto conceitual. **O que foi verificado em
> execução está marcado como *verificado***, incluindo: o conjunto de versões atual
> instalado num projeto isolado, com o código inicial rodando nele; as regras de
> lint contra um arquivo com violações plantadas; e o comportamento do Vite 6 e
> do Vite 8. As versões são as do registro do npm em **2026-11-27**.
>
> **Documentos relacionados**: [`CICD.md`](CICD.md) descreve o pipeline que roda
> estes comandos, e [`COMMITS.md`](../runtime/COMMITS.md) o fluxo de entrega.

Define a construção do sistema: Node e pnpm fixados, versões de dependência
centralizadas e travadas, artefato único, versão rastreável e o que faz o build
falhar.

---

## Premissas do Build

| Tema | Regra neste projeto |
|---|---|
| Comando único | **`pnpm check`** antes do push; os demais são partes dele ([seção 8](#8-comandos-padrão-e-artefatos-descartáveis)) |
| Node | **≥ 26** (LTS "Lithium"), em `engines` e `.nvmrc`, com `engine-strict` ([seção 1](#1-build-autocontido-no-repositório)) |
| Gerenciador | **pnpm 10**, versão exata em `packageManager` |
| Linguagem | **TypeScript `~6.0.3`**, **não** o 7: o 7 não expõe a API de compilador que os testes de arquitetura usam ([seção 6](#6-toolchain-fixada)) |
| Artefato de produção | **`dist/`**: HTML + arquivos com *hash*; **sem** mapas de fonte publicados |
| Lock file | **`pnpm-lock.yaml`**, instalação com `--frozen-lockfile` |
| Fonte única de versão | **`package.json`** → `define` do Vite → `app.started` |
| Avisos como erro | TypeScript estrito (com duas flags extras), ESLint com `--max-warnings 0` |
| Formatação | **uma** fonte: `.prettierrc`; o ESLint **não** formata |
| Análise estática | `tsc` + ESLint + **testes de arquitetura** (inclusive de ciclo de importação) |
| Registro de pacotes | só o registro público do npm, sem *mirror* nem origem local |
| Telemetria de build | **nenhuma**; ferramenta nova é avaliada também por isso |

---

## 1. Build Autocontido no Repositório

O projeto é construído com **pnpm** e **Vite**. O build não depende de nada que
não esteja declarado **no repositório**, além do **Node** e do **pnpm** da máquina:
as dependências vêm do registro, na versão travada pelo lock file.

| Etapa | Comando |
|---|---|
| Instalar (a partir do lock) | `pnpm install --frozen-lockfile` |
| Servidor de desenvolvimento | `pnpm dev` |
| Verificar tipos (código **e** testes) | `pnpm typecheck` |
| Lint | `pnpm lint` |
| Formatação | `pnpm format:check` (confere) · `pnpm format` (aplica) |
| Conferir os links da documentação | `pnpm check:docs` |
| Testar | `pnpm test` |
| Testar em navegador real | `pnpm test:browser` (Playwright; no CI, Chromium da imagem do *runner*) |
| Gerar o artefato | `pnpm build` |
| Conferir o artefato | `pnpm check:build` |
| Auditar dependências (rede) | `pnpm security` |
| **Tudo, antes do push** | `pnpm check` |
| Servir o artefato localmente | `pnpm preview` (ferramenta de desenvolvimento, **não** servidor de produção) |

### O Node é pré-requisito, e não detalhe

**Verificado:** o requisito de Node do projeto não é o do Vite, é o **mais restritivo
de todas as ferramentas** — e é o do `jsdom`, que roda os testes:

| Ferramenta | `engines.node` |
|---|---|
| `vite` 8.4 | `^20.19.0 \|\| >=22.12.0` |
| `vitest` 5.1 | `^22.12.0 \|\| ^24.0.0 \|\| >=26.0.0` |
| **`jsdom` 31** | **`^22.22.2 \|\| ^24.15.0 \|\| >=26.0.0`** |

Um Node 20 instala o Vite e **não** roda a suíte. Como o Node pode subir sem
custo, o projeto **sobe**: **Node ≥ 26**, o LTS vigente (verificado no índice de
versões do Node: `26` "Lithium", `24` "Krypton" e `22` "Jod" são as linhas LTS em
2026-11-27) — e a máquina de desenvolvimento já o roda.

```jsonc
// package.json
{
  "engines": { "node": ">=26.0.0" },
  "packageManager": "pnpm@10.34.9"
}
```

```text
# .nvmrc
26

# .npmrc
engine-strict=true
```

**Verificado:** com `engine-strict=true`, o `pnpm install` num Node fora do
`engines` **para** com `ERR_PNPM_UNSUPPORTED_ENGINE` e diz a versão esperada e a
encontrada — o sintoma que o README lista.

**O pnpm 10 troca de versão sozinho.** **Verificado:** com `packageManager:
pnpm@10.34.8` num projeto e o pnpm 10.34.9 instalado, `pnpm --version` respondeu
`10.34.8` — o pnpm **baixou** a versão declarada e passou a usá-la. Em máquina de
desenvolvimento isso é conveniente; num *runner* é um download de programa em cada
job, e esconde a divergência. Por isso a imagem do *runner*
([`CICD.md`](CICD.md#5-segredos-runner-e-ambiente-do-pipeline)) desliga o recurso
(`manage-package-manager-versions=false`) e o pipeline **confere** a versão.

**O `corepack` não vem com este Node.** Verificado: nesta máquina (Node 26) não
existe `corepack`, então o campo `packageManager` **não** instala o pnpm sozinho. O
README manda instalá-lo: `npm install --global pnpm@10.34.9`. (Rodar o pnpm por
`npx pnpm@10` funciona para uma verificação avulsa, mas baixa e executa um pacote
**sem versão exata** — não é o caminho do projeto.)

**Regras:**

- **O README declara os requisitos**: Node 26, pnpm 10 e os comandos. E lista os
  sintomas: "`ERR_PNPM_UNSUPPORTED_ENGINE` ⇒ `node --version` não é 26".
- **O build é autocontido no repositório**: ferramenta nova é fixada em arquivo
  versionado, nunca instalada à mão nem usada com `npx` sem versão.
- **Subir Node ou pnpm é decisão registrada** em
  [`DECISOES.md`](../fundamentos/DECISOES.md), com o motivo — e o `.nvmrc`, o
  `engines` e o README mudam **no mesmo PR**.

**Por quê:** build que depende do que está instalado na máquina é build não
reprodutível — e aqui isso é concreto: **o mesmo repositório instala em um Node e
não roda os testes em outro**.

---

## 2. Artefato: `dist/`

O artefato é uma **pasta de arquivos estáticos**, gerada por `vite build`:
`index.html` e `assets/` com **nomes contendo *hash***. Não há servidor nosso nem
runtime além do navegador.

**Regras:**

1. **O artefato de implantação é `dist/`, e só ele.** `pnpm dev` e `pnpm preview`
   são ferramentas de desenvolvimento, nunca alvo de implantação.
2. **Os mapas de fonte não são publicados.** O build usa `sourcemap: 'hidden'`
   (**verificado**, no Vite 6 e no Vite 8: o mapa é gerado e o JavaScript **não**
   traz a referência `sourceMappingURL`). Os mapas ficam **fora** do que é servido: o
   passo de publicação os move para um local privado, por versão, e
   `pnpm check:build` **falha** se o JavaScript referenciar um mapa
   (`//# sourceMappingURL`); o arquivo `.map` em `dist/` só não pode ser servido
   ([`SEGURANCA.md`](SEGURANCA.md#4-segredos--regra-curta)). Eles servem para
   desminificar a pilha dos eventos `critical`
   ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md#4-dados-sensíveis-fora-do-log)).
3. **Um artefato, qualquer destino.** O que muda de um ambiente para outro é a
   **configuração do build** (a URL da API, seção 3), e nunca o código.
4. **O servidor que entrega o artefato define os cabeçalhos**
   ([`SEGURANCA.md`](SEGURANCA.md#6-cabeçalhos-de-segurança) e
   [`PERFORMANCE.md`](PERFORMANCE.md#10-compressão-e-payload-enxuto)): `index.html`
   sem cache, `assets/` com cache longo e imutável.
5. **Empacotar o aplicativo num contêiner ou num binário** está **fora de
   escopo** do desafio.

**Por quê:** o que roda no navegador deve ser exatamente o que foi construído e
testado — a pasta única, com dependências travadas (seção 7), é o que garante isso.

---

## 3. Versão e Configuração de Build

### A versão

**Fonte única:** o campo `version` do `package.json`. Dali ela chega ao
aplicativo por `define` do Vite, e é lida **num só ponto**
(`composition/environment/readEnvironment`), de onde vai ao evento `app.started`
([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md#7-diagnóstico-no-lugar-do-health-check)):

```ts
// vite.config.ts
import pkg from './package.json' with { type: 'json' };
export default defineConfig({ define: { __APP_VERSION__: JSON.stringify(pkg.version) } });

// src/vite-env.d.ts
declare const __APP_VERSION__: string;
```

**Verificado:** o valor definido aparece no pacote gerado.

- **Um lugar só.** A versão não é digitada no README, no rodapé nem em constante de
  código — o build a **injeta**. Duas fontes são duas versões, e uma delas mente.
- **Padrão `X.Y.Z` obrigatório** (semver), conferido por `pnpm check:build`.
- **Hash de commit: não adotado.** Exigiria ler o repositório em tempo de build, e
  não há pipeline de release. **Se** o projeto sair do desafio, adota-se com
  `define` — registrar em [`DECISOES.md`](../fundamentos/DECISOES.md).

### A configuração (a URL da API)

**O código inicial tem um defeito de build.** O script `build` roda `vite build`
(modo `production`), mas o único arquivo de ambiente é `env/.env.dev`, usado só pelo
modo `dev`. **Verificado:** o pacote de produção gerado contém
`fetch("undefined/productions")` — o aplicativo construído **chama uma URL que não
existe**, sem nenhum erro de build.

**Regras:**

- **`VITE_API_URL` é obrigatória no build.** O Vite a lê do **ambiente do processo**
  (**verificado**: `VITE_API_URL=… vite build` embute o valor), de modo que o
  destino a fornece sem arquivo: `VITE_API_URL=https://… pnpm build`.
- **Nomes de modo padrão**: `env/.env.development` (a URL local) e, para
  documentar, `env/.env.example`. **Nenhuma URL de produção é versionada.** O modo
  customizado `dev` do código inicial sai.
- **`pnpm check:build` falha** se o pacote não contiver a URL da API, ou se ela for
  `undefined` — é o teste do defeito acima.
- **Só o que é público vai em `VITE_*`** ([`SEGURANCA.md`](SEGURANCA.md#4-segredos--regra-curta)):
  o pacote é entregue a todo mundo.
- **A leitura é uma só**, em `readEnvironment`, que valida e **impede a
  inicialização** com tela de configuração incorreta
  ([`VALIDACAO.md`](VALIDACAO.md#2-pontos-de-entrada-externa)).
- **O tipo do ambiente é declarado** (`ImportMetaEnv` em `vite-env.d.ts`), para
  `import.meta.env.VITE_API_URL` não ser `any`.

**Por quê:** "qual versão está em produção?" é a pergunta de primeira linha de
qualquer incidente — e "por que o aplicativo chama `undefined/…`?" é a pergunta que
um build sem verificação do artefato nunca responde antes de chegar a quem usa.

---

## 4. Checkout Limpo Constrói

O build **passa em um checkout limpo**: clonado do zero, sem cache prévio e sem
nada que só exista na máquina de quem escreveu.

```bash
git clone <repositório> && cd studio-flow
nvm use                              # lê o .nvmrc: Node 26
npm install --global pnpm@10.34.9    # o corepack não vem com este Node
pnpm install --frozen-lockfile
pnpm check
```

**Verificado:** a instalação a partir do lock, sem arquivo de lock novo, funciona; e
o `pnpm` 10 **não executa** scripts de instalação das dependências por padrão
(aviso observado: "Ignored build scripts: @tailwindcss/oxide, esbuild"). **O build e
os testes passaram com os dois ignorados**, então nenhum pacote precisa de script de
instalação hoje.

**Regras:**

1. **Nenhuma dependência por caminho local** (`file:`, `link:`, `workspace:` sem
   monorepo) nem por URL solta (`git+https://…` sem *commit* exato).
2. **Nenhum `.npmrc` versionado aponta a outro registro** nem leva credencial. O
   `.npmrc` do projeto só tem `engine-strict=true`.
3. **Nenhum script lê arquivo fora do repositório**, nem para "conferir", nem para
   gerar dado.
4. **Nenhuma ferramenta chega por `npx` sem versão exata**: o que o projeto
   executa é `devDependency` travada.
5. **Nenhuma citação de código de outra origem** em comentário, documento ou
   commit como origem de código reutilizado — o código é do projeto.

**Por quê:** o checkout limpo que constrói é a prova auditável de que o build não
depende de estado oculto.

---

## 5. Avisos São Erros

O build **falha** com aviso do compilador, do lint ou do empacotador. Código limpo
é pré-requisito para build.

### TypeScript

```jsonc
// tsconfig.app.json (trecho)
{
  "compilerOptions": {
    "strict": true,
    "noUncheckedIndexedAccess": true,       // `array[i]` e `record[chave]` passam a ser `T | undefined`
    "exactOptionalPropertyTypes": true,     // `x?: T` não aceita `undefined` explícito
    "noUnusedLocals": true,
    "noUnusedParameters": true,
    "types": ["node"],                      // o TypeScript 6 não inclui @types/* sozinho
    "paths": { "@/*": ["./src/*"] }         // alias de importação, sem `baseUrl`
  },
  "include": ["src", "tests"]
}
```

**Medido no código inicial:** adotar as **duas** flags estritas custa **4 erros em
`src/`** (e 8 nos testes atuais, onde se indexa array). Um deles é a causa do D11
(`deselectProduction` despacha `initialState.productions[0]`, que é `undefined`): a
flag **encontra** o defeito. As outras: `subtitle: string | undefined` passado a uma
propriedade `string`, e `steps[step]` indexado.

- **Os testes entram no `tsc -b`** (`include` com `tests`), porque os **testes de
  tipo** (`@ts-expect-error`,
  [`TESTES.md`](TESTES.md#3-tipos-de-teste)) só são verificados por ele.
- **O alias é um só, nos três lugares.** **Verificado:** o mesmo `@/` funciona no
  `tsc` (TypeScript 6, **sem** `baseUrl`), no `vitest` e no `vite build`, desde que
  o `vite.config.ts` declare `resolve.alias`.
- **`@ts-ignore` e `@ts-nocheck` são proibidos**; `@ts-expect-error` só com a
  explicação na mesma linha, e é o único jeito de calar o compilador.

### ESLint

O lint roda com **`--max-warnings 0`**: aviso é erro. A configuração
**verificada**, contra um arquivo com cada violação plantada (ESLint 9.27 e
`typescript-eslint` 8.33):

```js
// eslint.config.js (trecho) — regras que tornam mecânicos os outros documentos
{
  files: ['**/*.{ts,tsx}'],
  extends: [js.configs.recommended, ...tsEslint.configs.recommendedTypeChecked],
  languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
  rules: {
    complexity: ['error', 2],
    'no-restricted-syntax': ['error', { selector: 'SwitchStatement', message: 'switch é proibido: use tabela.' }],
    'no-restricted-imports': ['error', { patterns: [{ group: ['../*', '../../*', '../../../*'], message: 'Use o alias @/.' }] }],
    'import/no-default-export': 'error',
    '@typescript-eslint/no-floating-promises': 'error',
    '@typescript-eslint/explicit-module-boundary-types': 'error',
    '@typescript-eslint/no-explicit-any': 'error',
    '@typescript-eslint/no-non-null-assertion': 'error',
    'no-console': 'error',
  },
}
```

| Regra | O que torna mecânico | Documento | Verificado |
|---|---|---|---|
| `complexity: ['error', 2]` | no máximo **um** condicional ou laço por função | [`CONDICIONAIS.md`](../codigo/CONDICIONAIS.md#regra-mensurável-de-revisão) | `a ? 1 : 0` duas vezes numa função acusa "complexidade 3"; uma função com um `if` passa |
| `no-restricted-syntax` (`SwitchStatement`) | sem `switch` | `CONDICIONAIS.md` | acusa o `switch` |
| `no-restricted-imports` (`../*`) | imports absolutos | [`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#3-imports-absolutos-pelo-alias) | acusa `'../fx/ok'` |
| `import/no-default-export` | sem `export default` | `ESTRUTURA.md` | acusa |
| `no-floating-promises` | toda promessa tem dono | [`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#8-nenhuma-assincronia-implícita) | acusa `load();` solto (**exige lint com tipos**, `projectService`) |
| `explicit-module-boundary-types` | todo export declara retorno | [`VALORES.md`](../codigo/VALORES.md#9-tipos-explícitos-em-assinaturas-públicas) | acusa; um **componente** declara `: ReactElement` |
| `no-explicit-any`, `no-non-null-assertion` | sem `any` nem `!` | `VALORES.md` | acusam |
| `no-console` | `console` só no adaptador de log (override para `infrastructure/log`) | [`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md) | já existia |

**Dois achados sobre a configuração que o código inicial já tinha:**

- **`import/no-relative-parent-imports` estava inativa.** O código usa `../..` em
  vários arquivos e a regra **não acusou nenhum**: sem um resolvedor de módulos, ela
  não sabe o que é "pai". Foi **trocada** por `no-restricted-imports`, que não
  depende de resolvedor.
- **O lint com tipos é novo**: o `recommended` sem tipos não vê promessa solta. É
  mais lento, e é o que paga `no-floating-promises`.

`eslint-plugin-jsx-a11y` (preset `recommended`) entra na mesma configuração
([`INTERFACE.md`](../codigo/INTERFACE.md#6-acessibilidade-o-contrato)), junto de
`ban-ts-comment` (sem `@ts-ignore`; `@ts-expect-error` só com descrição),
`no-misused-promises` e `react-refresh/only-export-components` como **erro**.

**O `eslint.config.js` não formata e tem blocos por papel:** o código da aplicação,
com tipos; o único lugar com `console` (`src/infrastructure/log/`); os testes (sem
`explicit-module-boundary-types`); `*.config.ts` (o Vite exige `export default`); e a
ferramentaria em JavaScript (`eslint.config.js`, `scripts/`), sem tipos.

**Verificado** (ESLint 9.39, `typescript-eslint` 8.74, plugin de hooks 7.1,
`jsx-a11y`): com uma violação plantada por regra, o lint acusou `complexity`
(`x ? (y ? 1 : 0) : 2` dá 3), `switch`, import `../`, `export default`, promessa solta,
`any`, `!`, `console`, retorno não declarado, `@ts-ignore`, `@ts-expect-error` sem
descrição, clique sem teclado e diretiva de supressão que não suprime nada; e **não**
acusou o `console` em `infrastructure/log`, o `@ts-expect-error` descrito, o
`vite.config.ts` nem os `scripts/`. **Medido no código inicial:** 113 ocorrências, a
maioria `no-restricted-imports` (40) e `complexity` (16) — o trabalho das refatorações.

### O empacotador

**Verificado:** o Rollup do **Vite 6** **não** trata aviso como erro por padrão (um
ciclo de dependência gerou um aviso e o build passou), mas com `onwarn` que lança o
ciclo virou erro e apontou o caminho (`a.ts -> b.ts -> a.ts`). **No Vite 8
(Rolldown) isso não vale mais:** um ciclo **não gerou aviso algum**, nem com
`checks.circularDependency` ligado e `onLog` que lança.

**Por isso o ciclo de importação é checado por teste de arquitetura**
(`noImportCycles`), e não pelo empacotador. **Verificado:** um detector sobre a
leitura de imports (a mesma de `dependencyRule`) acusou `domain/a.ts -> domain/b.ts
-> domain/c.ts -> domain/a.ts` e deixou passar o módulo sem ciclo.

### Supressão: pontual e justificada

| | Correto | ERRADO |
|---|---|---|
| Escopo | `// eslint-disable-next-line regra -- motivo` **na linha** | `/* eslint-disable */` no arquivo, ou a regra desligada em `eslint.config.js` |
| Motivo | a explicação **depois do `--`**, dizendo qual nível da hierarquia falhou | silêncio |
| Rede de segurança | `reportUnusedDisableDirectives: 'error'`: uma supressão que não suprime nada **falha** o lint | supressão permanente que mascara avisos novos |

**Por quê:** aviso é a ferramenta pagando para te contar algo. Build que passa com
aviso treinou todo mundo a ignorá-la — e, no próximo aviso real (uma promessa
solta, um índice sem checagem), ninguém olha. Tratar como erro desde o primeiro dia
mantém o sinal legível; adotar depois custa semanas de limpeza.

---

## 6. Toolchain Fixada

A versão da toolchain é fixada **no repositório**, nunca deixada ao que a máquina
tem instalado.

### O conjunto verificado

O projeto **sobe as ferramentas**, mas fixa **o conjunto que foi instalado e
exercitado**. **Verificado:** num projeto isolado, instalou-se o conjunto abaixo e
rodou-se **o código inicial** nele — `tsc -b`, `vite build` e a suíte de testes (a
suíte teve o **mesmo resultado** de antes: 19 passam e os 14 de contrato falham, como
esperado).

| Ferramenta | Atual no código inicial | **Alvo** | Observação |
|---|---|---|---|
| Node | (sem requisito) | **≥ 26** | seção 1 |
| pnpm | — | **10.34.9** | seção 1 |
| TypeScript | 5.8.3 | **`~6.0.3`** | **não o 7** (abaixo) |
| Vite | 6.3.5 | **^8.4** | exige as mudanças de configuração abaixo |
| `@vitejs/plugin-react` | 4.x | **^6.3** | exige **Vite ^8** |
| Vitest | 3.2.7 | **^5.1** | Node `^22.12 \|\| ^24 \|\| >=26` |
| `jsdom` | 31 | **^31** | já está |
| React / React DOM | 19.1.0 | **^19.3** | |
| `react-router-dom` | 7.6.1 | **≥ 7.18** ou **dispensar** | todos os avisos de produção estão nele ([`SEGURANCA.md`](SEGURANCA.md#9-cadeia-de-suprimentos)) |
| ESLint | 9.27 | **9.x** (não o 10) | `eslint-plugin-jsx-a11y` e `eslint-plugin-import` declaram suporte só até o 9; `@eslint/js` **^9** |
| `typescript-eslint` | 8.33 | **^8.74** | aceita TypeScript `<6.1.0` |
| Prettier | (içado, não declarado) | **^3.10**, **dependência direta** | seção 9 |
| Tailwind | 4.1.8 | **^4.3** | e **`devDependency`** |

**Por que o TypeScript fica no 6.** O `latest` do registro é o **7.0.2**, o
compilador nativo — e **ele não expõe a API clássica**: o `main` do pacote aponta só
para um arquivo de versão, e a API nova vive em `typescript/unstable/*`.
**Verificado.** Os testes de arquitetura deste projeto leem o código com
`ts.createSourceFile`, e o `typescript-eslint` 8.74 declara
`typescript >=4.8.4 <6.1.0`. **A última linha com a API clássica é a 6.0.3.**
Subir para o 7 é decisão futura, **condicionada** a o `typescript-eslint` o aceitar
e a uma saída para os testes de arquitetura.

**O que o conjunto novo exige (verificado):**

- **Vite 8 só aceita `manualChunks` como função.** O objeto `manualChunks:
  { vendor: ['react', 'react-dom'] }` do código inicial **quebra o build** (`TypeError:
  manualChunks is not a function`). A divisão manual **sai**: o código inicial tem
  uma rota e o `vendor` ficou com 11,87 kB, com o `react-dom` dentro do pacote
  principal de qualquer jeito.
- **O TypeScript 6 não inclui `@types/*` sozinho**: `"types": ["node"]` no
  `tsconfig` (sem isso, `process` some dos testes). **O `paths` sem `baseUrl`
  funciona.**
- **O tamanho do pacote muda só com o bump.** O **mesmo código** passou de
  **128,96 kB para 144,04 kB (gzip), +11,7%** (Vite 8, React 19.3 e
  `react-router-dom` 7.18). O **orçamento de pacote**
  ([`PERFORMANCE.md`](PERFORMANCE.md#6-pacote-peso-do-javascript-entregue)) é
  **recalculado depois do bump**, e a linha de base nova é a medida no conjunto
  novo — a causa **não foi isolada**.
- **O plugin de *hooks* do React mudou de versão maior** (7.x): a configuração do
  ESLint é reconferida ao subir — **a validar ao aplicar**.

### Regras

- **Versões exatas onde a faixa é perigosa** (`typescript` com `~`, o gerenciador em
  `packageManager`); nos demais, `^` com o lock travando (seção 7).
- **Subir uma ferramenta é uma mudança com teste**: instala, roda o código atual no
  conjunto novo e registra o resultado — **a mesma verificação que justificou este
  conjunto**. "Atualizar tudo e ver" não é método.
- **O que passa local passa em qualquer pipeline futuro, e vice-versa.**

**Por quê:** o conjunto de ferramentas é um sistema com restrições cruzadas — o
`jsdom` limita o Node, o `typescript-eslint` limita o TypeScript, o plugin do React
limita o Vite, o `jsx-a11y` limita o ESLint. Fixar o conjunto, e não cada peça, é o
que evita descobrir uma incompatibilidade no meio de um PR.

---

## 7. Dependências: Fonte Única e Lock File

**Regras:**

1. **Versões em um único ponto**: o `package.json`, travado pelo `pnpm-lock.yaml`.
   Nenhuma versão é repetida em outro arquivo.
2. **Lock file versionado e instalação congelada.** Com `--frozen-lockfile`, o mesmo
   commit resolve **as mesmas versões** em qualquer dia; sem o lock, uma versão
   transitiva nova muda o build sem nenhum diff. Atualizar uma dependência é um
   commit que **altera o lock** — a revisão enxerga.
3. **Nenhuma versão curinga** (`*`, `latest`, `x`). Faixas `^` são aceitas porque o
   lock as fixa.
4. **Classificação correta.** O que só roda no build vai em `devDependencies`.
   **Verificado:** o `tailwindcss` está em `dependencies` mas só é usado por
   `@import "tailwindcss"` no CSS — **build-only**; vai para `devDependencies`. A
   classificação importa porque `pnpm audit --prod` decide o gate de segurança
   ([`SEGURANCA.md`](SEGURANCA.md#9-cadeia-de-suprimentos)).
5. **Dependência usada é dependência declarada.** **Verificado:** o `prettier` está
   instalado mas **não é uma dependência direta** (aparece por içamento, via o plugin
   do ESLint); isso quebra ao primeiro `pnpm install` que mude o içamento. Todo pacote
   que o projeto **importa ou executa** é declarado.
6. **Dependência nova passa pelos critérios** de
   [`PERFORMANCE.md`](PERFORMANCE.md#como-se-decide-uma-biblioteca) e de
   [`SEGURANCA.md`](SEGURANCA.md#9-cadeia-de-suprimentos) (licença, manutenção, sem
   telemetria nem script de instalação, publicador conferido) e entra em
   [`DECISOES.md`](../fundamentos/DECISOES.md).
7. **Dependência morta sai.** Uma ferramenta de detecção de arquivo, export e
   dependência não usados (`knip` 6.48, avaliada) fica útil numa base de milhares de
   arquivos pequenos — **a validar** se vale como gate.
8. **O registro é o público do npm** — e só ele (seção 4).

**Dependências a acrescentar** (cada uma já justificada no documento de origem):
`prettier`, `eslint-plugin-jsx-a11y`, `axe-core`, `json-server` (testes de
integração com servidor real), `@dnd-kit/sortable` (reordenação),
`@vitest/coverage-v8` (o gate de 100% de [`TESTES.md`](TESTES.md#8-cobertura-mínima)),
`@playwright/test` (navegador real, com o Chromium do sistema) e, se for decidido,
`@fontsource-variable/inter`.

**Por quê:** dependência é código de terceiro executado na máquina de quem usa, e
build determinístico é a condição de investigação: com lock, "o que mudou?" tem
resposta no diff de um commit. Cadeia de suprimentos e reprodutibilidade são o
mesmo problema.

---

## 8. Comandos Padrão e Artefatos Descartáveis

Existe **uma** sequência de build, a mesma no notebook e em qualquer pipeline futuro:

| # | Etapa | Comando | Precisa de rede? |
|---|---|---|---|
| 1 | Instalar, a partir do lock | `pnpm install --frozen-lockfile` | na primeira vez |
| 2 | Tipos (código e testes) | `pnpm typecheck` → `tsc -b` | não |
| 3 | Lint | `pnpm lint` → `eslint . --max-warnings 0` | não |
| 4 | Formatação | `pnpm format:check` → `prettier --check .` | não |
| 5 | Links da documentação | `pnpm check:docs` | não |
| 6 | Testar | `pnpm test` → `vitest run` | não |
| 7 | Gerar o artefato | `pnpm build` → `tsc -b && vite build` | não |
| 8 | Conferir o artefato | `pnpm check:build` | não |
| 9 | Auditar dependências | `pnpm security` → `pnpm audit --prod --audit-level high` | **sim** |

`pnpm check` executa as etapas 2 a 8 e **é o comando que vale antes do push**. A
etapa 9 consulta o registro de pacotes e, por isso, **não** entra em `pnpm test`
(que é autocontido — [`TESTES.md`](TESTES.md#9-execução-local)): roda no gate
([`CICD.md`](CICD.md#2-gate-de-merge)).

`pnpm check:build` é o roteiro que lê `dist/` e **falha** se: a URL da API não está
no pacote (ou é `undefined`); há `<script>` ou `<style>` em linha no HTML; há
variável `VITE_*` fora da lista permitida; o JavaScript referencia um mapa de
fonte; ou a versão não é `X.Y.Z`
([`SEGURANCA.md`](SEGURANCA.md#11-as-verificações-de-segurança)).

```jsonc
// package.json (trecho)
"scripts": {
  "dev": "vite",
  "build": "tsc -b && vite build",
  "preview": "vite preview",
  "typecheck": "tsc -b",
  "lint": "eslint . --max-warnings 0",
  "format": "prettier --write .",
  "format:check": "prettier --check .",
  "test": "vitest run",
  "test:baseline": "vitest run tests/challenge/baseline",
  "test:contract": "vitest run tests/challenge/contract",
  "check:build": "node scripts/checkBuild.mjs",
  "check:docs": "node scripts/checkDocs.mjs",
  "security": "pnpm audit --prod --audit-level high",
  "check": "pnpm typecheck && pnpm lint && pnpm format:check && pnpm check:docs && pnpm test && VITE_API_URL=http://localhost:3001 pnpm build && pnpm check:build"
}
```

- **O pipeline executa exatamente estes comandos** — não existe "modo CI" com flags
  especiais.
- **Testes rodam sem rede, sem serviço externo e sem credencial real** após a
  instalação.
- **Saída de build nunca é commitada**: `dist/`, `node_modules/` e `*.local` já estão
  no `.gitignore` do projeto, **que não é alterado**. O que falta (`*.tsbuildinfo`,
  `.eslintcache`, `coverage/`, `playwright-report/`, `test-results/`,
  `data/api.local.json`) fica em `.git/info/exclude`, que é **local de cada clone** e
  não é versionado — o `.env`, o `.env.local` e o lixo de editor já vêm do ignore
  global. Quem clona repõe essas linhas; o CI não precisa delas, porque parte de um
  *checkout* limpo. O que **é** versionado: `pnpm-lock.yaml`, `.nvmrc`, `.npmrc`, `.editorconfig`, `.prettierrc`.
- **Caminhos de máquina** (um `.env.local`) ficam **fora** do repositório.

**Por quê:** o custo de um build misterioso é que só uma máquina entende como
construir o projeto. Sequência única e documentada mantém o conhecimento de build no
mesmo lugar do resto da padronização.

---

## 9. Formatação e Análise Estática

**Formatação não se discute em review, e tem uma fonte só.**

**O achado do código inicial (medido):** o estilo está definido em **dois lugares
que se contradizem**. O `.prettierrc` manda `semi: false`, aspas duplas, sem vírgula
final e `bracketSpacing: false`; a regra `prettier/prettier` embutida no
`eslint.config.js` manda `semi: true`, aspas simples, vírgula final e
`bracketSpacing: true`. O resultado são **dois estilos no mesmo repositório** (metade
dos arquivos de cada lado) e **456 erros de lint**, quase todos de formatação.

**Verificado:** com **uma** fonte de estilo (as opções do ESLint, passadas ao
`.prettierrc`) e `prettier --write`, os erros caem de **456 para 55** — e **46** dos 55
são a regra `indent` do núcleo do ESLint, que **briga com o Prettier** (as duas
formatam o `switch`/`case` de formas diferentes).

**O `.prettierrc` declara todas as opções de estilo, inclusive as que valem o padrão**
— assim ninguém depende do padrão de uma versão futura. Ele **não** repete o layout
(`printWidth`, `tabWidth`, `useTabs`, `endOfLine`): isso vem do `.editorconfig`.

| Opção | Valor | Efeito |
|---|---|---|
| `semi` | `true` | ponto e vírgula no fim da instrução |
| `singleQuote`, `jsxSingleQuote` | `true` | aspas simples, também em atributos JSX |
| `quoteProps` | `as-needed` | aspas em chave de objeto só quando preciso |
| `trailingComma` | `all` | vírgula final em objetos, listas, parâmetros e chamadas |
| `bracketSpacing` | `true` | `{ a }`, com espaços |
| `bracketSameLine` | `false` | o `>` do JSX multilinha desce para a linha seguinte |
| `arrowParens` | `always` | `(x) => x`, sempre com parênteses |
| `objectWrap` | `preserve` | respeita a quebra que o autor deu à primeira chave |
| `singleAttributePerLine` | `false` | atributos JSX só quebram se não couberem |
| `proseWrap` | `preserve` | não reflui texto (o Markdown fica fora do Prettier) |
| `htmlWhitespaceSensitivity` | `css` | o padrão do Prettier para HTML |
| `embeddedLanguageFormatting` | `auto` | formata CSS e outros embutidos |
| `experimentalTernaries` | `false` | formato clássico do ternário |
| `experimentalOperatorPosition` | `end` | operador no fim da linha ao quebrar |
| `plugins` + `importOrder*` | ver arquivo | ordem fixa dos imports: React, terceiros, `@/`, relativos |

**Verificado** (Prettier 3.10.1 e o plugin de imports 5): o arquivo é aceito sem aviso, os
imports saem na ordem acima e a largura de 100 colunas **vem do `.editorconfig`** — sem
ele, a mesma linha de 93 colunas quebra aos 80.

**Regras:**

- **`.prettierrc` é a fonte do estilo** — `semi`, aspas simples, vírgula final em
  tudo — e **nada mais formata**: o `.editorconfig` o complementa com o **layout**
  (indentação e as 100 colunas, veja abaixo), e o ESLint **não formata**.
- **Os imports são a exceção das 100 colunas.** Um caminho longo não tem onde
  quebrar, e o Prettier não o parte. A linha que passar do limite **por causa de um
  import** leva, na linha **de cima**, `// editorconfig-checker-disable-next-line` —
  nunca no fim da própria linha. Qualquer outra linha longa se resolve quebrando o
  código (por exemplo, extraindo as classes de estilo para uma constante).
- **O `.editorconfig` é o contrato de layout por tipo de arquivo**, e duas
  ferramentas o tornam obrigatório: o Prettier o lê (indentação, largura e fim de
  linha do que ele formata) e o `editorconfig-checker` (`.ecrc`) o confere em tudo —
  Markdown, YAML, shell e Rust inclusive —, no hook de commit e na trilha
  `editorconfig` do CI. Layout novo (um tipo de arquivo, uma largura) entra **ali**,
  nunca como convenção de revisão. O estilo de código (aspas, ponto e vírgula,
  vírgula final) fica no `.prettierrc`: **o que é layout está no `.editorconfig`; o
  que é estilo, no `.prettierrc`.**
- **As regras de formatação do ESLint saem** (`indent`, `quotes`, `semi`,
  `comma-dangle`) **e o `prettier/prettier` dentro do ESLint também**: formatar não é
  papel do lint, e a regra duplica o `prettier --check` e deixa o editor lento. A
  formatação é conferida por `pnpm format:check`.
- **O Prettier é dependência direta** (seção 7), com o plugin de ordenar imports.
- **Uma formatação em massa, num commit só.** O primeiro PR da migração é **só**
  `prettier --write`, sem mudança de comportamento, para que o `diff` das correções
  seguintes mostre só o que importa.
- **As regras de exportação do ESLint** (`import/group-exports`,
  `import/exports-last`) **saem**: com **um** export por arquivo elas não têm o que
  conferir, e o `oneExportPerFile` as substitui.

**Cinco listas de "o que ignorar", uma regra.** Cada ferramenta lê a sua, em formato
próprio, e não dá para unificá-las. O que se **pode** é fixar o que elas têm em comum e
**testar**:

| Ferramenta | Arquivo | Acrescenta à lista comum |
|---|---|---|
| Git | `.gitignore` (original, **não se altera**) e `.git/info/exclude` | `*.tsbuildinfo`, `.eslintcache`, `api.local.json` |
| ESLint | `eslint.config.js` (`ignores`) | — |
| EditorConfig | `.ecrc` (`Exclude`) | `logs/`, `public/` (binários), `pnpm-lock.yaml`, `*.tsbuildinfo` |
| Markdownlint | `.markdownlint-cli2.yaml` (`ignores`) | — |
| Prettier | `.prettierignore` (quando adotado) | `pnpm-lock.yaml`, `data/`, `docs/`, `.github/`, `*.md` |

**Lista comum:** `node_modules`, `dist`, `coverage`, `playwright-report`,
`test-results` e `tools` (ferramentaria local, não versionada). Pasta de saída nova
entra **nas cinco** de uma vez, e `node scripts/checkIgnores.mjs` falha com o nome da
ferramenta e do item que falta. **Verificado** com divergências plantadas: ele acusou
cada uma. Roda na trilha `qualidade` do CI.

**`tsconfig` e ESLint repetem "variável não usada".** O `noUnusedLocals` e o
`noUnusedParameters` do compilador e a regra `no-unused-vars` do ESLint acusam o mesmo.
**Mantêm-se as duas:** o `tsc -b` roda sozinho no `pnpm build`, sem o ESLint, e é ele
que garante o build limpo; a regra do ESLint dá o erro no editor, sem esperar o `tsc`.

**A análise estática do projeto é feita por três coisas:**

1. **O `tsc`** com as flags estritas (seção 5).
2. **O ESLint** com as regras da seção 5.
3. **Os testes de arquitetura** — a forma de "regra verificável vira regra de
   análise, e não item de checklist humano":

   | Teste | Regra que torna mecânica |
   |---|---|
   | `dependencyRule` | direção de dependência entre camadas ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md#a-regra-é-verificável-não-de-boa-vontade)) |
   | `noImportCycles` | **nenhum ciclo de importação** (seção 5) |
   | `oneExportPerFile`, `noBarrels`, `absoluteImports` | a granularidade e os imports |
   | `sideEffectsOnlyInInfrastructure` | `console`, `Date`, `fetch`, `localStorage` e `import.meta.env` só onde autorizado |
   | `makeBrandUsage` | `makeBrand` só nas funções de criação do próprio tipo |
   | `testsMirrorSource`, `noFocusedTests` | cada peça tem teste; nada de `.only`/`.skip` |
   | `exportsAreDocumented` | TSDoc em todo export ([`DOCUMENTACAO.md`](../codigo/DOCUMENTACAO.md#ferramentas--imposição-por-teste)) |
   | `errorCodes`, `tryCatchOnlyInInfrastructure` | códigos de erro e onde se captura ([`ERROS.md`](ERROS.md#8-código-de-erro-legível-e-verificado-por-teste)) |
   | `inputsAreValidated`, `noAssertedJson` | toda entrada é validada ([`VALIDACAO.md`](VALIDACAO.md#4-ponto-único-na-interface)) |
   | `noDangerousApis`, `noExternalResources` | sem XSS por API, sem recurso de terceiro ([`SEGURANCA.md`](SEGURANCA.md)) |
   | `noModuleLevelMutableState` | sem estado global mutável ([`ASSINCRONIA.md`](../runtime/ASSINCRONIA.md#7-sem-estado-global-mutável)) |
   | `noHardCodedColors` | só tokens de cor ([`INTERFACE.md`](../codigo/INTERFACE.md#5-estilo-tokens-variantes-e-tema)) |
   | `logEventsAreDocumented` | todo evento de log está na tabela |

   **Todos leem a árvore sintática com a API do compilador** (TypeScript 6, seção 6),
   e o protótipo de cada um foi verificado contra violações plantadas no documento de
   origem.

4. **A revisão**, para o que nenhum dos três alcança.

**Por quê:** comentário de review sobre formatação treina o autor a ignorar o resto
do comentário; e convenção que só vive na cabeça de quem fundou o projeto morre na
primeira revisão feita por outra pessoa. Teste de arquitetura é convenção com
memória.

---

## 10. Proveniência — De Onde Vêm Ferramentas e Dependências

Todo código de terceiro que entra no build tem origem conhecida e versão fixada:

- **Fonte oficial, declarada no repositório**: o registro público do npm para
  dependências e o próprio `pnpm`. Nenhum *mirror* pessoal, nenhuma fonte
  acrescentada em máquina particular.
- **Nenhum script baixado é executado como parte do build** — sem `curl | sh`, sem
  `postinstall` que baixa binário, sem `npx` de pacote sem versão. O `pnpm` 10 já
  **bloqueia** os scripts de instalação (verificado, seção 4); a lista de exceções,
  se um dia houver, é explícita e justificada.
- **Nenhuma ferramenta de build envia dados a terceiro.** O Vite, o Vitest e o
  `pnpm` não enviam telemetria por padrão; um plugin, uma integração de CI ou um
  serviço "para depurar o build" que o faça é **rejeitado** pelo mesmo critério de
  [`SEGURANCA.md`](SEGURANCA.md#1-sem-telemetria-e-sem-terceiros) — **a conferir na
  adoção de cada ferramenta**.
- **As ferramentas são versionadas no repositório e instaladas pelo build**: o
  gerenciador em `packageManager`, o Node em `.nvmrc`, os pacotes no lock.
- **Toda dependência nova passa antes pelos critérios**: (1) é necessária, ou o
  problema se resolve com a plataforma? (2) carrega telemetria ou chamada de rede
  embutida? — rejeitada de imediato se sim; (3) é mantida e conhecida? (4) licença
  compatível?

**Por quê:** o build é a primeira porta de entrada da cadeia de suprimentos — tudo
que ele executa roda com permissão de ler o código e de publicar o artefato. Reduzir
essa superfície ao mínimo declarado e versionado é o mesmo racional do menor
privilégio, aplicado a quem constrói.

---

## 11. Alterações Exatas na Configuração

O que muda nos arquivos atuais para que o projeto cumpra este documento:

| # | Hoje (código inicial) | Passa a ser | Seção |
|---|---|---|---|
| 1 | sem `engines`, sem `packageManager`, sem `.nvmrc` | `engines.node >=26`, `packageManager pnpm@10.34.9`, `.nvmrc` `26`, `.npmrc` `engine-strict=true` | 1 |
| 2 | `vite --mode dev`; só `env/.env.dev`; build de produção **sem** a URL da API | modos padrão; `env/.env.development` + `env/.env.example`; `VITE_API_URL` obrigatória no build; `check:build` a confere | 3 |
| 3 | versão digitada em lugar nenhum | `define: { __APP_VERSION__ }` a partir do `package.json` | 3 |
| 4 | `tsconfig.app.json` só com `strict`; `include: ["src"]` | + `noUncheckedIndexedAccess`, `exactOptionalPropertyTypes`, `types: ["node"]`, `paths` (`@/*`), `include` com `tests` | 5 |
| 5 | `eslint.config.js` com `prettier/prettier`, `indent`, `quotes`, `semi`, `comma-dangle`, `import/group-exports`, `import/exports-last`; sem lint com tipos | tira as regras de formatação; `recommendedTypeChecked` + `projectService`; `complexity`, `no-restricted-*`, `no-floating-promises`…; `--max-warnings 0`; `reportUnusedDisableDirectives` | 5 e 9 |
| 6 | `.prettierrc` **contradiz** o ESLint | **uma** fonte (semi, aspas simples, vírgula final); `prettier` como dependência direta | 9 |
| 7 | `.editorconfig` mínimo (só `[*]`) | seções por tipo: código a 100 colunas, Markdown sem limite, Rust com 4, Makefile com tabulação, binários e lock *unset* | 9 |
| 8 | `vite.config.ts`: `sourcemap: true`, `manualChunks` objeto, sem alias | `sourcemap: 'hidden'`, **sem** `manualChunks`, `resolve.alias` (`@`), bloco `test` | 2, 5 e 6 |
| 9 | `tailwindcss` em `dependencies`; `prettier` implícito | `tailwindcss` em `devDependencies`; `prettier`, `axe-core`, `eslint-plugin-jsx-a11y`, `json-server`, `@dnd-kit/sortable` declarados | 7 |
| 10 | Vite 6, Vitest 3, TypeScript 5.8, React 19.1, `react-router-dom` 7.6 | o conjunto da seção 6 | 6 |
| 11 | scripts: `dev`, `build`, `lint`, `preview` (e `test*` acrescentados) | os scripts da seção 8, com `check` | 8 |
| 12 | `index.html`: `lang="en"` e fonte do Google | `lang="pt-BR"`; fonte autohospedada | [`INTERFACE.md`](../codigo/INTERFACE.md#6-acessibilidade-o-contrato), [`SEGURANCA.md`](SEGURANCA.md#1-sem-telemetria-e-sem-terceiros) |
| 13 | README: sem requisitos de Node nem de pnpm global | Node 26, `npm i -g pnpm@10.34.9`, os comandos e os sintomas | 1 |
| 14 | `.gitignore` sem `*.tsbuildinfo`, `.eslintcache` | **não se altera o `.gitignore`**: as linhas vão em `.git/info/exclude` (local) | 8 |

```ts
// vite.config.ts — resultado pretendido (esboço; validar ao aplicar)
import { fileURLToPath } from 'node:url';
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

import pkg from './package.json' with { type: 'json' };
import { securityHeaders } from './config/securityHeaders';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  define: { __APP_VERSION__: JSON.stringify(pkg.version) },
  envDir: './env/',
  server: { port: 3000 },
  preview: { headers: securityHeaders },
  build: { sourcemap: 'hidden' },
  test: { environment: 'jsdom', setupFiles: ['./tests/support/setup.ts'], restoreMocks: true },
});
```

> **Sobre dependências:** diferente de um desafio que as proíba, aqui as linhas
> acima **acrescentam** pacotes — cada um com o critério e a alternativa descartada
> no documento que o pede. O que o documento **não** faz é adotar por conveniência.

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| **Node ≥ 26** (LTS), `engines` + `.nvmrc` + `engine-strict` | manter compatível com Node 20 | verificado: o `jsdom` 31 exige `^22.22.2 \|\| ^24.15 \|\| >=26`; o Node pode subir sem custo |
| **pnpm 10 exato** em `packageManager`, instalado por `npm i -g` | `corepack`; `npx pnpm` | verificado: este Node não traz `corepack`; `npx` sem versão exata baixa e executa o que vier |
| **TypeScript `~6.0.3`**, **não o 7** | TypeScript 7 (o `latest`) | verificado: o 7 não expõe a API de compilador dos testes de arquitetura, e o `typescript-eslint` aceita só `<6.1.0` |
| **ESLint 9**, não o 10 | ESLint 10 | verificado: `jsx-a11y` e `import` declaram suporte só até o 9 |
| **Subir o conjunto** (Vite 8, Vitest 5, React 19.3, plugin-react 6) | ficar em Vite 6 / Vitest 3 | verificado: o código inicial roda no conjunto novo com o mesmo resultado de testes; exige as mudanças da seção 6 |
| **Sem `manualChunks`** | converter para função | o Vite 8 só aceita função, e a divisão não tinha efeito útil (uma rota) |
| `sourcemap: 'hidden'` e mapas fora do que é servido | `sourcemap: true` | verificado: gera o mapa sem a referência no JavaScript |
| **`VITE_API_URL` obrigatória no build**, conferida em `check:build` | build sem a variável | verificado: o build de produção do código inicial chama `undefined/productions` |
| `noUncheckedIndexedAccess` e `exactOptionalPropertyTypes` | só `strict` | medido: 4 erros em `src/`, um é a causa do D11 |
| **Uma fonte de formatação** (`.prettierrc`); o ESLint não formata | `prettier/prettier` dentro do ESLint | medido: 456 → 55 erros; a regra `indent` do ESLint briga com o Prettier |
| `no-restricted-imports` no lugar de `import/no-relative-parent-imports` | manter a regra do plugin | verificado: a do plugin não acusou nenhum `../..` |
| **Lint com tipos** (`projectService`) | lint sem tipos | `no-floating-promises` só existe com tipos |
| **`noImportCycles` como teste de arquitetura** | aviso do empacotador | verificado: o Rolldown (Vite 8) não acusa ciclo |
| `tailwindcss` em `devDependencies`; `prettier` direta | como estão | verificado: build-only; e o `prettier` só existe por içamento |
| **Lista comum de ignores, conferida por roteiro** | cada ferramenta com a sua lista, sem conferência | as listas já divergiam (`public`, `logs`, `playwright-report`) |
| Manter `noUnused*` do `tsc` **e** `no-unused-vars` do ESLint | só uma das duas | o build roda sem ESLint; o editor acusa mais cedo com o lint |
| `pnpm security` separado de `pnpm test` | auditar dentro da suíte | a auditoria precisa de rede, e a suíte é autocontida |

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Node fora do `engines` "porque funcionou" | `engine-strict`; Node 26 (seção 1) |
| `npx pnpm`, `npx` de ferramenta sem versão | `devDependency` travada; pnpm por `packageManager` (seções 1 e 4) |
| Subir "tudo para a última" e ver o que quebra | subir o **conjunto**, verificado com o código atual (seção 6) |
| TypeScript 7 com ferramentas que dependem da API clássica | `~6.0.3` até haver saída (seção 6) |
| `manualChunks` como objeto (Vite 8) | sem divisão manual, ou função (seção 6) |
| Build de produção sem `VITE_API_URL` | variável obrigatória, conferida em `check:build` (seção 3) |
| Modo customizado (`--mode dev`) só para escolher o `.env` | modos padrão (seção 3) |
| Versão digitada em mais de um lugar | `package.json` → `define` (seção 3) |
| Publicar mapas de fonte | `sourcemap: 'hidden'` e mapas fora do servido (seção 2) |
| Dependência por `file:`/`link:`/URL solta | versão do registro, travada pelo lock (seção 4) |
| Aviso "tolerado" (`--max-warnings` alto, `@ts-ignore`) | `--max-warnings 0`; `@ts-expect-error` com motivo (seção 5) |
| `eslint-disable` de arquivo inteiro | `disable-next-line` com `--` e motivo (seção 5) |
| Esperar que o empacotador acuse ciclo de importação | teste `noImportCycles` (seção 5) |
| Estilo definido no `.prettierrc` **e** no ESLint | uma fonte (seção 9) |
| `indent`/`quotes`/`semi` do ESLint junto do Prettier | o ESLint não formata (seção 9) |
| Pacote usado mas não declarado (içado) | dependência direta (seção 7) |
| Ferramenta de build em `dependencies` | `devDependencies` (seção 7) |
| Versão curinga (`*`, `latest`) ou sem lock file | `^` com `pnpm-lock.yaml` e `--frozen-lockfile` (seção 7) |
| Auditar dentro de `pnpm test` | `pnpm security` no gate (seção 8) |
| Saída de build (`dist/`) commitada | gerada e descartável (seção 8) |
| Formatação discutida em review | `.prettierrc` + `pnpm format:check` (seção 9) |
| Regra verificável como item de checklist humano | teste de arquitetura (seção 9) |
| Ferramenta que envia dados do build a terceiro | rejeitada (seção 10) |

---

## Checklist

Antes de abrir um PR que mexe em build, toolchain ou dependências:

- [ ] `pnpm check` passa em checkout limpo, com Node 26 e pnpm 10?
- [ ] Os requisitos do README, o `engines`, o `.nvmrc` e o `packageManager` continuam iguais?
- [ ] O `tsc -b` passa com as duas flags estritas, incluindo os testes?
- [ ] O lint passa com `--max-warnings 0`, e nenhum `eslint-disable` é de arquivo inteiro nem sem motivo?
- [ ] A formatação vem só do `.prettierrc`, e `pnpm format:check` passa?
- [ ] Nenhum ciclo de importação (`noImportCycles`) e nenhuma violação dos testes de arquitetura?
- [ ] `pnpm check:build` passa: a URL da API está no pacote, sem script em linha, sem referência a mapa de fonte, com versão `X.Y.Z`?
- [ ] O pacote de produção cresceu menos que o orçamento, **medido no conjunto atual** de ferramentas?
- [ ] Se subi uma ferramenta: instalei o conjunto, rodei o código atual nele e registrei o resultado?
- [ ] Se acrescentei dependência: critérios, alternativa descartada e `DECISOES.md` no PR, no lugar certo (`dependencies` × `devDependencies`)?
- [ ] O `pnpm-lock.yaml` mudou **só** com justificativa, e nenhuma versão curinga entrou?
- [ ] `pnpm security` não acusa aviso alto nem crítico de produção?
- [ ] A saída do build continua fora do versionamento?
- [ ] Este documento descreve o estado atual do build (não o de quando nasceu)?

---

**[API ←](API.md)**
