# Medição 02 · Baseline de segurança do código inicial

Registro das verificações de segurança feitas no **código inicial** do desafio
(já compilável, sem nenhuma correção funcional), **antes** de refatorar. É a
referência com que o resultado final será comparado
([`SEGURANCA.md`](../padronizacao/qualidade/SEGURANCA.md#11-as-verificações-de-segurança)).

- Data: 2026-11-27
- Alvo: o projeto no estado do baseline compilável; as verificações de pacote
  rodaram numa **cópia**, e nenhum arquivo do projeto foi alterado
- Escopo: **só a máquina local, só os nossos processos, nada destrutivo**; a
  única consulta de rede é a do registro de pacotes, para a auditoria

## Ambiente

Mesmo ambiente de [`01-baseline-renderizacoes.md`](01-baseline-renderizacoes.md):
notebook Alienware 16 Aurora, Intel Core 5 210H, Arch Linux, Node v26.13.1;
`pnpm` 10 (via `npx pnpm@10`), Vite 6.3.5, `json-server` 0.17.4.

## Resultado: 10 verificações, 4 protegidas e 6 expostas

| Verificação | O que se tenta | Resultado | Evidência |
|---|---|---|---|
| `apis-perigosas` | procurar `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`, `target="_blank"` sem `rel` | **protegido** | nenhuma ocorrência em `src/` |
| `scripts-inline` | procurar `<script>` sem `src` e `<style>` no HTML construído | **protegido** | 0 e 0 em `dist/index.html`: uma CSP estrita é possível em produção |
| `variaveis-publicas` | o que do ambiente vai para o pacote público | **protegido** | só `VITE_API_URL` (`http://localhost:3001`), que **está** dentro do JavaScript público; não há segredo |
| `poluicao-de-prototipo` | mesclar dado de fora em objetos | **protegido** | o código só usa *spread* com chaves próprias; o merge recursivo não existe |
| `recursos-externos` | requisições a terceiros ao abrir a página | **exposto** | `index.html` carrega a fonte de `fonts.googleapis.com`: o navegador de quem usa envia IP e `User-Agent` a um terceiro |
| `mapas-de-fonte` | o que o build publica além do necessário | **exposto** | `sourcemap: true`: 2 mapas em `dist/assets` (1,97 MB e 42,6 kB) com o código-fonte original |
| `cabecalhos-de-seguranca` | cabeçalhos que o servidor do aplicativo envia | **exposto** | `vite preview` só envia `Cache-Control: no-cache`: nenhum cabeçalho de segurança |
| `dependencias-de-producao` | `pnpm audit --prod` (35 pacotes únicos) | **exposto** | **13** avisos, todos em `react-router` (instalado 7.6.1): 7 altos e 6 moderados; correção a partir da 7.18.0 |
| `dependencias-todas` | `pnpm audit` na árvore completa (506 pacotes únicos) | **exposto** | **93** avisos: 7 baixos, 33 moderados, 50 altos e **3 críticos** (`tar`, `tinypool`); a maioria em ferramentas de desenvolvimento |
| `cors-do-servidor` | origem arbitrária na API | **exposto** | o `json-server` devolve `Access-Control-Allow-Origin` **igual à origem pedida** (inclusive `http://evil.example`) com `Access-Control-Allow-Credentials: true` |

## Outras verificações feitas

| O que | Resultado |
|---|---|
| Cabeçalhos configurados em `preview.headers` do Vite | **são aplicados**, inclusive em arquivos de `/assets` |
| HTML servido pelo `vite` (desenvolvimento) | traz **um `<script type="module">` inline** (o preâmbulo do React Refresh): a CSP estrita **não** vale em desenvolvimento, só no pacote de produção |
| Cabeçalhos de segurança do `json-server` | só `X-Content-Type-Options: nosniff` (e `X-Powered-By: Express`) |
| *Spread* `{...body}` com `__proto__` vindo de `JSON.parse` | seguro: não herda o campo e não polui `Object.prototype` |
| `Object.assign({}, body)` com o mesmo corpo | o objeto **herda** o campo; `Object.prototype` não é poluído |
| Merge recursivo ingênuo com o mesmo corpo | **polui `Object.prototype`** |
| Fonte autohospedada `@fontsource-variable/inter` | 5.3.0, licença OFL-1.1, mantida (modificada em 2026-07-19) |

## Avisos de produção (`pnpm audit --prod`)

Todos no caminho `react-router-dom > react-router`:

| Severidade | Versões afetadas | Corrigido em |
|---|---|---|
| alta | `>=7.0.0 <=7.8.2` | `>=7.9.0` |
| alta | `>=7.0.0 <7.12.0` e `<=7.11.0` | `>=7.12.0` |
| alta | `>=7.0.0 <7.14.0` | `>=7.14.0` |
| alta | `>=7.0.0 <=7.14.1` | `>=7.14.2` |
| alta | `>=7.0.0 <7.15.0` | `>=7.15.0` |
| alta | `>=7.0.0 <7.18.0` | `>=7.18.0` |
| moderada (6 avisos) | de `>=6.0.0` até `<7.18.0` | `>=7.9.6` a `>=7.18.0` |

> **A exploração não foi avaliada.** Vários avisos do `react-router` dizem respeito a
> recursos que este aplicativo não usa (por exemplo, renderização no servidor). A
> correção é a atualização, e o aplicativo tem **uma única rota** — o que permite
> também dispensar a biblioteca (decisão em
> [`DECISOES.md`](../padronizacao/fundamentos/DECISOES.md)).

## Como repetir

```bash
# 1. APIs perigosas e recursos externos no código-fonte
grep -rnE "dangerouslySetInnerHTML|innerHTML|outerHTML|insertAdjacentHTML|document\.write|eval\(|new Function|localStorage|sessionStorage|target=.?_blank|https?://" src index.html

# 2. pacote de produção: scripts inline, URL da API, mapas de fonte
npx vite build --mode dev && cat dist/index.html && ls dist/assets/*.map

# 3. dependências
npx pnpm@10 audit --prod        # o que vai ao navegador
npx pnpm@10 audit               # a árvore completa

# 4. cabeçalhos do servidor do aplicativo
npx vite preview --port 4301 & curl -sI localhost:4301/
```

Os testes de arquitetura de segurança (APIs perigosas, recursos externos) leem a
árvore sintática do compilador; o protótipo usado aqui acusou todos os usos
perigosos plantados e deixou passar `target="_blank"` com `rel="noopener noreferrer"`
e `setTimeout` com função.
