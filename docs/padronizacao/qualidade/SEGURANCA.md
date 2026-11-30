[← Índice](../../PADRONIZACAO_INDEX.md) · [← PERFORMANCE.md](PERFORMANCE.md)

# Segurança — React / Vite / TypeScript

> **Escopo**: a postura de segurança de uma **aplicação de página única (SPA)**
> em **React 19 + Vite + TypeScript** que consome uma API REST. Num front-end, o
> que importa é diferente do de um servidor: **todo o código e toda a
> configuração que chegam ao navegador são públicos**, o código de quem usa
> roda no navegador **dele** (com os riscos de injeção de script), e a maior
> superfície real costuma ser a **cadeia de pacotes** (npm). O que se aplica está
> nas seções 1 a 9; o que não se aplica está em
> [Controles e Destino](#controles-e-destino) e, no caso dos riscos reais que
> ficam em aberto, na [seção 10](#10-riscos-conhecidos-e-fora-de-escopo).
>
> **Nota sobre exemplos**: os trechos de código e configuração abaixo são
> ilustrativos — a regra normativa é o texto conceitual. **Os fatos sobre o
> código inicial e sobre as ferramentas foram verificados em execução** e estão
> em [`docs/medicoes/02-baseline-seguranca.md`](../../medicoes/02-baseline-seguranca.md),
> com o ambiente, o resultado de cada verificação e como repetir. O **código** é
> em inglês; **comentários e documentação** são em português.

Define a postura de segurança deste front-end: ausência de telemetria e de
terceiros, o cliente que **não** é a barreira, privilégio mínimo no navegador,
segredos (que não existem no cliente), logs sem dado sensível, cabeçalhos de
segurança, proteção contra injeção, CORS, **cadeia de suprimentos** — e o que
**não** está coberto.

**Contexto que pesa em tudo abaixo:** a aplicação **não manipula dado pessoal
nem financeiro** (as cenas do desafio são fictícias), mas **fala com uma API
aberta, sem autenticação nem validação** (o `json-server` do desafio), e o
**pacote de produção traz dependências com vulnerabilidades conhecidas**. As
regras abaixo valem como se o dado fosse sensível: é o hábito que se leva para
quando ele for.

---

## Controles e Destino

| Controle | Situação | Motivo |
|---|---|---|
| Sem telemetria e sem terceiros (seção 1) | **Vale** | achado concreto: o `index.html` carrega a fonte de um terceiro |
| Entrada e saída na borda (seção 2) | **Vale** | o cliente **não** é a barreira de segurança; a saída é escapada pelo React |
| Mínimo de privilégios no navegador (seção 3) | **Vale** | política de segurança de conteúdo (CSP) estrita é possível: o HTML construído não tem script nem estilo em linha |
| Segredos (seção 4) | **Regra curta** | o cliente **não pode** guardar segredo: tudo que vai ao pacote é público |
| Logs sem dado sensível (seção 5) | **Vale** | o console é visível a quem usa; o buffer de log é exportável |
| Cabeçalhos de segurança (seção 6) | **Vale** | vêm do servidor que **entrega** o aplicativo, e não da API |
| Proteção contra injeção (seção 7) | **Vale** | XSS, URL, poluição de protótipo |
| CORS (seção 8) | **Vale, do ponto de vista do cliente** | quem decide é o servidor; o do desafio **reflete qualquer origem** |
| Cadeia de suprimentos (seção 9) | **Vale, e é o maior risco medido** | 13 avisos em dependência de produção, todos em uma biblioteca |
| Autenticação e autorização (seção 10) | **Fora de escopo** | a API do desafio é aberta |
| HTTPS obrigatório (seção 10) | **Fora de escopo** | o TLS é terminado fora da aplicação |
| Limite de taxa (seção 10) | **Fora de escopo** | é do servidor |
| Sanitização de HTML | **Não se aplica** | não há HTML vindo de usuário; o React escapa a saída |
| Arquivos enviados | **Não se aplica** | não há envio de arquivo |
| Verificações de segurança (seção 11) | **Vale** | mostram o que o código deixa passar, e guardam o resultado contra regressão |

---

## 1. Sem Telemetria e Sem Terceiros

O aplicativo não envia dados de uso, *analytics* ou telemetria a servidores
externos, e **não carrega nenhum recurso de terceiro** ao abrir a página. Tudo
que o navegador baixa vem da origem do aplicativo e da API configurada.

**O achado do código inicial (verificado):** o `index.html` carrega a fonte de
`fonts.googleapis.com`. Cada pessoa que abre o aplicativo **envia seu IP e seu
`User-Agent` a um terceiro**, sem decisão registrada — telemetria por outro
nome — e a política de conteúdo (seção 3) precisa abrir exceção para esse
domínio.

**Regras:**

- **Nenhum script, folha de estilo, fonte ou imagem de CDN ou de terceiro**
  em tempo de execução. A fonte é **autohospedada** (a candidata verificada é
  `@fontsource-variable/inter`, 5.3.0, licença OFL-1.1, mantida): entra no pacote,
  sai da mesma origem.
- **Dependência com telemetria embutida é critério de rejeição** na avaliação de
  qualquer biblioteca nova ([`PERFORMANCE.md`](PERFORMANCE.md#como-se-decide-uma-biblioteca),
  critério 3, e [seção 9](#9-cadeia-de-suprimentos)).
- **Telemetria futura é decisão nova, com registro próprio** em
  [`DECISOES.md`](../fundamentos/DECISOES.md) — nunca uma adição silenciosa de
  biblioteca que "já manda para fora". `web-vitals`, se adotada, alimenta só o log
  **local** ([`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md)).
- **Nenhum relatório de erro enviado a terceiro** (Sentry e semelhantes) sem a
  mesma decisão: o log pode conter dado de quem usa, e exportá-lo é exportar
  dado por um caminho que ninguém revisou.
- **Um teste de arquitetura** (`noExternalResources`) acusa `http(s)://` de outro
  domínio no `index.html`, nos estilos e em literais de `src/` (a exceção é a base
  da API, que vem do ambiente, e a declaração de *namespace* do SVG).

**Por quê:** cada chamada externa é superfície de ataque, dependência de rede e
vazamento de metadados de quem usa — e é o tipo de coisa que ninguém lembra de
revisar depois de colocada.

---

## 2. O Cliente Não É a Barreira de Segurança

Toda validação feita no navegador é **para a pessoa que usa** (mensagem rápida,
campo certo). Ela **nunca** é controle de segurança: quem controla o navegador
(ou chama a API sem ele) a contorna.

- **O servidor valida de novo, sempre.** O do desafio **não valida nada**
  (verificado: aceita `title: 12345`, `step: "banana"` e um corpo vazio), então,
  aqui, a validação do cliente é a regra real
  ([`VALIDACAO.md`](VALIDACAO.md)) — mas isso é uma **limitação do servidor do
  desafio**, registrada na [seção 10](#10-riscos-conhecidos-e-fora-de-escopo), e
  não uma garantia de segurança.
- **O que vem da API é entrada não confiável.** Entra como `unknown`, é lido por
  uma função que conhece os campos e só então vira tipo do domínio
  ([`VALIDACAO.md`](VALIDACAO.md#9-nunca-confie-no-que-veio-de-fora)). É o que
  impede que um campo inesperado do servidor chegue à tela.
- **A saída é escapada pelo React.** Todo texto renderizado pelo caminho normal
  (`{valor}`) é tratado como texto, nunca como HTML. As exceções estão proibidas
  (seção 7).
- **O formato é declarado, não presumido**: data (`parseCalendarDate`), número
  (`parseEpisodeNumber`), conjunto fechado (`step` de 1 a 5).
- **O tamanho de todo texto é limitado** (`maxLength` e a regra da tabela): um
  título de 50 milhões de caracteres não pode travar a interface nem ser
  enviado.

**Por quê:** a entrada é a superfície de ataque dominante, e a fronteira é o único
ponto em que a confiança é decidida. Validar de forma declarada e central vale
para toda tela presente e futura sem exigir que cada uma se lembre da regra.

---

## 3. Mínimo de Privilégios no Navegador

A página roda com o **mínimo** de poder necessário: só carrega código da própria
origem, só fala com a API configurada, e não pede nenhum recurso do aparelho que
não use. Quem impõe isso é a **política de segurança de conteúdo (CSP)**, entregue
como **cabeçalho** pelo servidor que serve o aplicativo (seção 6).

```text
# política do pacote de PRODUÇÃO — uma diretiva por privilégio
default-src 'self';
script-src 'self';
style-src 'self';
img-src 'self' data:;
font-src 'self';
connect-src 'self' <origem da API>;
object-src 'none';
base-uri 'none';
form-action 'self';
frame-ancestors 'none'
```

| Diretiva | O que impede |
|---|---|
| `script-src 'self'` | executar script de outra origem **ou em linha**: reduz o dano de uma injeção |
| `style-src 'self'` | estilo de outra origem; ver a nota sobre estilo em linha abaixo |
| `connect-src 'self' <API>` | o código falar com **qualquer** servidor além da API: barra a exfiltração de dados |
| `font-src 'self'`, `img-src 'self' data:` | recursos de terceiros (a fonte do Google, no código inicial) |
| `object-src 'none'`, `base-uri 'none'` | *plugins* e a troca da base de URLs |
| `form-action 'self'` | enviar um formulário para fora |
| `frame-ancestors 'none'` | ser embutida em outra página (*clickjacking*) |

**O que foi verificado, e o que não foi:**

- **O HTML construído não tem script nem estilo em linha** (0 e 0 em
  `dist/index.html`), então `script-src 'self'` é possível **no pacote de
  produção**.
- **O servidor de desenvolvimento serve um `<script type="module">` em linha** (o
  preâmbulo do React Refresh). Por isso a política estrita vale em **produção**
  (`vite preview` e o servidor de destino), e o desenvolvimento usa um conjunto
  **sem** CSP.
- **O Vite aplica cabeçalhos configurados** em `preview.headers` e
  `server.headers`, inclusive nos arquivos de `/assets` — verificado.
- **A `connect-src` leva a origem da API**, vinda do mesmo ambiente que a
  aplicação lê (`VITE_API_URL`), e não digitada em outro lugar.
- **A política não impede estilo aplicado por script** (o React atribui estilos
  pela API do navegador, não por atributo no HTML). **A validar num navegador ao
  aplicar:** `@dnd-kit` e `@headlessui/react` usam estilo em linha; se algum
  deles quebrar com `style-src 'self'`, a exceção é registrada em
  [`DECISOES.md`](../fundamentos/DECISOES.md) com a diretiva mínima
  (`style-src-attr`), e não com `'unsafe-inline'` geral.
- **A CSP por `<meta>` é mais fraca** que a por cabeçalho (não cobre
  `frame-ancestors`); serve só de plano B.

**Sobre o aparelho:** o aplicativo não usa câmera, microfone nem localização, e a
`Permissions-Policy` (seção 6) os desabilita — assim uma biblioteca que um dia
tente usá-los é barrada.

**Por quê:** privilégio é o que transforma falha comum em incidente. Uma injeção
de script numa página **sem** CSP pode ler e enviar tudo a qualquer servidor; com
uma CSP estrita, ela esbarra no `connect-src`.

---

## 4. Segredos — Regra Curta

**O cliente não pode guardar segredo.** Tudo o que chega ao navegador — código,
configuração, variáveis de ambiente do build — é **público**: qualquer pessoa
abre as ferramentas de desenvolvedor e lê.

**Verificado:** o Vite embute no JavaScript público todas as variáveis com o
prefixo `VITE_` — o `VITE_API_URL` aparece dentro do arquivo `index-*.js` do
pacote. Isso é o comportamento esperado, e é exatamente por isso que a regra é:

- **Nenhum segredo real em variável `VITE_*`**, nem em código, nem em teste, nem em
  log, nem em mensagem de commit. Um segredo no cliente **já está vazado**.
- **Só configuração pública vive no ambiente do cliente** (a URL da API). Um teste
  de pacote (seção 11) lê o build e **falha** se aparecer qualquer variável fora
  de uma lista permitida.
- **Chave de API de terceiro não é "escondida" no front-end.** Se uma
  integração exigir segredo, a chamada passa por um servidor nosso que o guarda
  — não existe cofre no navegador.
- **Token de sessão** (quando houver autenticação, [`API.md`](API.md#10-autenticação-autorização-e-fronteira))
  **não** vai em `localStorage` nem `sessionStorage` sem decisão registrada: tudo
  que está lá é legível por **qualquer script da origem**, e uma injeção o
  exfiltra. A forma mais segura é um cookie `HttpOnly` definido pelo servidor.
- **O `.gitignore` e o ignore global cobrem** `.env.local`, `*.local` e `.env`; o hook de commit recusa `*.pem` e `*.key` —
  arquivos onde um segredo tende a nascer. O arquivo versionado
  (`env/.env.development`, mais o `env/.env.example`) contém **só** a URL da API.
- **Segredo nunca é logado** nem aparece em mensagem de erro
  ([seção 5](#5-logs-sem-dados-sensíveis)).
- **Mapas de fonte publicados expõem o código original.** Verificado: com
  `sourcemap: true`, o build publica 2 mapas (1,97 MB e 42,6 kB) com todo o código
  e os comentários. Em produção, o padrão é `sourcemap: 'hidden'` (gera os mapas
  sem referenciá-los) e **não os publicar**, ou guardá-los só onde se
  investigam erros. A decisão fica em [`BUILD.md`](BUILD.md).

**Por quê:** a regra "nada de segredo no histórico do git" vale em qualquer
projeto — e no front-end há uma segunda, mais dura: nada de segredo **no
pacote**, porque o pacote é entregue a todo mundo.

---

## 5. Logs Sem Dados Sensíveis

Logs nunca contêm senhas, tokens, `Authorization`, dados pessoais nem o **corpo**
de uma requisição ou de uma resposta. Usa-se máscara na origem ou omissão — a
mesma regra de [`ERROS.md`](ERROS.md#7-log-de-erro-estruturado) e
[`OBSERVABILIDADE.md`](../runtime/OBSERVABILIDADE.md).

**Regras:**

- **O log passa pela porta única do projeto**, com **campos nomeados**: a máscara
  por nome de campo (`token`, `senha`, `authorization`, `email`…) é aplicada num
  ponto só, e não por quem loga.
- **Log identifica quem fez o quê — nunca inclui o valor que prova o quem.**
  `sceneId` é auditoria; um token, não.
- **O navegador é um ambiente hostil para log**: o console é visível a quem usa e a
  qualquer extensão, e o que o aplicativo guarda é legível por qualquer script da
  origem.

### Armadilhas específicas do navegador e do JavaScript

| Armadilha | Por quê | Regra |
|---|---|---|
| `console.log(objeto)` | imprime **o objeto inteiro** no console de qualquer pessoa | nenhuma chamada a `console` fora do adaptador de log ([`ESTRUTURA.md`](../fundamentos/ESTRUTURA.md)) |
| `String(error)`, `JSON.stringify(error)`, `error.stack` | trazem URLs, caminhos e o texto de exceção de bibliotecas | do erro entram **só** o nome e a mensagem tratados; a pilha só vai ao evento crítico |
| **Corpo de resposta de erro** no log | o 500 do `json-server` (verificado) devolve a **pilha com caminhos de arquivo do servidor** | log de requisição = método, caminho, status, código e duração ([`API.md`](API.md#3-erro-como-o-cliente-traduz-cada-resposta)) |
| Log **persistido** em `localStorage` | legível por qualquer script da origem, e sobrevive à sessão | o buffer de log vive **em memória**; persistir é decisão registrada |
| Log **exportável** | quem o recebe vê tudo que está nele | a exportação é ato explícito da pessoa, e o conteúdo já está mascarado |
| **Quebra de linha em dado do usuário** num log exportado como texto | injeção de log (linhas forjadas) | cada quebra vira `_` no adaptador |
| `console.debug` em produção | detalhe de desenvolvimento visível a todos | o nível `debug` é desligado no pacote de produção |

```ts
// CORRETO — identifica sem expor; o objeto não é logado
logAt(log, 'info', 'scene.moved', logFieldOf('sceneId', scene.id), logFieldOf('actionId', actionId));

// ERRADO — imprime o objeto inteiro, inclusive o que ninguém previu que estaria lá
console.log('cena movida', scene, response);

// ERRADO — o corpo de uma resposta de erro pode vazar caminhos e pilha do servidor
logAt(log, 'error', 'scene.save_failed', logFieldOf('body', await response.text()));
```

**Por quê:** log é o artefato mais compartilhado do sistema — quem investiga um
problema o recebe por e-mail —, e ninguém pensa em log como superfície de
vazamento até o vazamento.

---

## 6. Cabeçalhos de Segurança

Os cabeçalhos de segurança **vêm do servidor que entrega o aplicativo** (o *host*
do pacote), e **não** da API. O Vite não envia nenhum por padrão — verificado: o
`vite preview` responde só com `Cache-Control: no-cache`. A configuração vive
**num único dado**, usado pelo `vite.config.ts` (para `preview` e para o
desenvolvimento) e copiada, **a partir dele**, para o servidor de destino:

| Cabeçalho | Valor | Ameaça mitigada |
|---|---|---|
| `Content-Security-Policy` | a política da [seção 3](#3-mínimo-de-privilégios-no-navegador) | injeção de script, exfiltração, recursos de terceiros, *clickjacking* (`frame-ancestors`) |
| `X-Content-Type-Options` | `nosniff` | o navegador inferir um tipo e executar o conteúdo |
| `Referrer-Policy` | `no-referrer` | vazamento da URL em cabeçalho `Referer` |
| `Permissions-Policy` | `camera=(), microphone=(), geolocation=()` | uma biblioteca (ou uma injeção) usar o aparelho |
| `Cross-Origin-Opener-Policy` | `same-origin` | outra janela ganhar referência à nossa |
| `X-Frame-Options` | `DENY` | *clickjacking* em navegador antigo (a CSP já cobre os atuais) |

```ts
// config/securityHeaders.ts — os valores, num objeto imutável (o ÚNICO ponto onde são escritos)
export const securityHeaders = { /* … */ } as const;

// vite.config.ts — a mesma fonte, para o preview; o desenvolvimento usa o conjunto SEM a CSP
export default defineConfig({ preview: { headers: securityHeaders }, server: { headers: devSecurityHeaders } });
```

**Regras:**

- **Aplicados num único ponto**, para toda resposta do servidor do aplicativo —
  nunca "quando lembrarem". Foi **verificado** que o Vite os aplica também aos
  arquivos de `/assets`, e não só ao HTML.
- **O desenvolvimento não usa a CSP estrita** (seção 3), e as duas configurações
  vêm do **mesmo** módulo, para não divergirem.
- **O servidor de destino repete os mesmos valores**, gerados a partir da fonte
  única, e o contrato de implantação ([`CICD.md`](CICD.md)) os lista. Uma CSP que
  só existe no desenvolvimento não protege ninguém.
- **A API não é onde esses cabeçalhos se configuram.** O `json-server` só envia
  `X-Content-Type-Options: nosniff` (verificado); o servidor real da API tem a
  própria configuração.
- **HSTS não é enviado pelo aplicativo.** Ele só tem efeito sobre HTTPS, e o TLS é
  terminado fora (proxy/balanceador) — é lá que o `Strict-Transport-Security` é
  configurado (seção 10).
- **Contrato testado:** o teste da seção 11 sobe o `vite preview` e confere que o
  HTML **e** um arquivo de `/assets` trazem os cabeçalhos.

**Por quê:** cabeçalho de segurança é a única defesa que o servidor consegue impor
ao navegador depois que a resposta saiu — e é barato demais para ficar de fora.

---

## 7. Proteção Contra Injeção

### Script (XSS)

O React **escapa** o que renderiza pelo caminho normal. O risco está nas formas de
**sair** desse caminho, todas proibidas em `src/` e **verificadas por teste**:

| Proibido | Por quê |
|---|---|
| `dangerouslySetInnerHTML` | injeta HTML sem escape |
| `.innerHTML`, `.outerHTML`, `.insertAdjacentHTML(…)`, `document.write(…)` | o mesmo, fora do React |
| `eval(…)`, `new Function(…)`, `setTimeout("texto")`, `setInterval("texto")` | executam texto como código |
| `<a target="_blank">` sem `rel="noopener noreferrer"` | a página aberta ganha referência à nossa (`window.opener`) |
| `href`, `src` ou `action` vindos de dado **sem leitura** | `javascript:` e `data:` executam script |

O teste `noDangerousApis` lê a árvore sintática e acusa todos eles. **Verificado:**
um protótipo acusou cada uso perigoso plantado e **deixou passar** o `target="_blank"`
com `rel` e o `setTimeout` com função.

- **URL que vem de dado** só vira `href` depois de uma **função de leitura** que a
  analisa com `new URL(…)` e permite **só** os protocolos `http:` e `https:`.
  Hoje não há nenhuma; a regra vale para o dia em que houver.
- **Nenhum `new RegExp(textoDoUsuario)`**: a expressão vem do código, nunca do
  dado, e não tem repetição aninhada (`(a+)+`), que trava a thread (ReDoS).
- **Sem `postMessage` nem janelas de terceiros** sem decisão registrada.

### Parâmetros de URL

A URL de cada requisição é montada com `URL` e `URLSearchParams`
([`API.md`](API.md#2-base-e-versão-do-contrato)), que **codificam** os valores. Um
título como `a&step=5` nunca vira um segundo parâmetro, como aconteceria
concatenando texto.

### Poluição de protótipo (*prototype pollution*)

Mesclar dado de fora num objeto pode alterar o protótipo de **todos** os objetos.
**Verificado** com um corpo `{"__proto__":{"polluted":true}}` vindo de `JSON.parse`:

| Operação | Resultado |
|---|---|
| `{ ...corpo }` (*spread*) | **seguro**: `__proto__` vira chave própria, sem herança e sem poluir |
| `Object.assign({}, corpo)` | o objeto **herda** `polluted`; `Object.prototype` não é poluído |
| **mesclagem recursiva ingênua** | **polui `Object.prototype`** — todo objeto da aplicação passa a ter `polluted` |

```ts
// CORRETO — lê só as chaves conhecidas; o resto do corpo nunca é copiado
// infrastructure/scene/sceneFromJson.ts

// PROIBIDO — mesclagem recursiva de dado de fora
const merge = (target: any, source: any) => { /* copia chaves, inclusive __proto__ */ };
```

- **Nenhuma mesclagem recursiva de dado não confiável.** O dado de fora é **lido**
  (`*FromJson`, só as chaves conhecidas), e nunca **copiado** para um objeto
  existente.
- **`Object.assign` e *spread* sobre dado de fora** só depois da leitura — e o
  *spread* de um corpo cru nunca vai a um estado nem a um corpo de requisição
  ([`API.md`](API.md#5-fronteira-de-tipos-json--domínio)).
- **Bibliotecas de mesclagem** (`lodash.merge` e semelhantes) sobre dado de fora
  são recusadas na avaliação (seção 9).

### Desserialização

- **`JSON.parse` é a única desserialização.** Nada de `eval` de JSON, de
  `structuredClone` de dado de fora para objetos de classe, nem de bibliotecas que
  instanciam tipos arbitrários.
- **XSS por SVG**: ícones vêm de componentes (`lucide-react`), nunca de texto SVG de
  dado.

**Por quê:** injeção é a classe de ataque mais antiga e ainda a mais frequente —
ela explora a confusão entre código e dado. Quando o framework escapa por
construção e o código **lê** o que vem de fora, a confusão deixa de existir.

---

## 8. CORS

CORS decide quais **origens de navegador** podem ler as respostas da API. **Quem
decide é o servidor**; o cliente só pode **não atrapalhar** e **não depender de
configuração frouxa**.

**O que foi verificado no servidor do desafio:** o `json-server` devolve
`Access-Control-Allow-Origin` **igual à origem pedida** — inclusive uma origem
arbitrária como `http://evil.example` — junto de
`Access-Control-Allow-Credentials: true`. Em **desenvolvimento** isso é
conveniente; em um servidor real, **refletir qualquer origem com credenciais é uma
falha grave**, porque qualquer site poderia ler respostas autenticadas de quem
visitasse. É o risco 3 da [seção 10](#10-riscos-conhecidos-e-fora-de-escopo).

**Regras do cliente:**

- **Nunca `mode: 'no-cors'`** para "fazer funcionar": a resposta fica opaca, e o
  erro de configuração é só escondido.
- **`credentials: 'omit'`** em toda chamada ([`API.md`](API.md#7-o-cliente-é-sem-estado-de-sessão)):
  mesmo que o servidor aceite credenciais, o cliente não as envia.
- **Nenhum *proxy* de desenvolvimento** que contorne o CORS fica no pacote de
  produção.
- **Cabeçalho personalizado** (`X-Request-Id`) exige que o servidor o permita no
  preflight — verificado no `json-server` e exigido de um servidor real
  ([`API.md`](API.md#4-pipeline-da-requisição)).
- **Em produção, as origens do servidor são explícitas**, vindas de configuração —
  nunca `*`, e nunca o reflexo da origem pedida.

> **Limite honesto:** CORS protege a *leitura* da resposta **no navegador**; **não**
> protege a API de quem chama direto (`curl`, outro servidor). Sem autenticação,
> qualquer cliente fora de navegador opera livremente (seção 10).

---

## 9. Cadeia de Suprimentos

Num front-end, **cada pacote do `package.json` e cada dependência dele roda no
navegador de quem usa** — ou na máquina de quem constrói. A cadeia de pacotes é a
maior superfície real, e a primeira medição dela mostrou isso:

**Medido no código inicial** (`pnpm audit`, em 2026-11-27):

| Escopo | Avisos | Severidade |
|---|---|---|
| **Produção** (`audit --prod`: o que vai ao navegador; 35 pacotes únicos) | **13**, todos em `react-router` (instalado 7.6.1) | 7 altos e 6 moderados; correção a partir da **7.18.0** |
| Árvore completa (506 pacotes únicos) | **93** | 7 baixos, 33 moderados, 50 altos e **3 críticos** (`tar`, `tinypool`), a maioria em ferramentas de desenvolvimento |

A exploração **não foi avaliada** (vários avisos tratam de recursos que o
aplicativo não usa, como renderização no servidor). O que a medição prova é que
**ninguém estava olhando**: o código inicial tem uma única rota e uma biblioteca
de roteamento inteira, com todos os avisos de produção dentro dela.

**Regras:**

- **Lockfile versionado e instalação congelada.** O `pnpm-lock.yaml` é do repositório
  e o gate instala com `--frozen-lockfile`: a árvore que foi revisada é a que roda.
- **Auditoria como parte do gate.** `pnpm audit --prod` **falha** o gate em aviso
  **alto ou crítico**; os moderados são registrados e corrigidos em prazo. A árvore
  completa (ferramentas de desenvolvimento) é **relatada**, e os críticos têm dono e
  prazo — uma ferramenta de build comprometida roda **na máquina de quem constrói**.
  *A auditoria consulta o registro de pacotes (rede), então **não** faz parte de
  `pnpm test`, que é autocontido ([`TESTES.md`](TESTES.md#9-execução-local)):
  roda em `pnpm security`, no gate ([`CICD.md`](CICD.md#2-gate-de-merge)).*
- **Roteamento: atualizar ou dispensar.** O aplicativo tem **uma única rota**
  (`/`). As duas saídas são válidas: atualizar `react-router-dom` para ≥ 7.18.0, ou
  **remover a biblioteca** e montar a página direto — o que elimina os 13 avisos
  de produção e reduz o pacote. A escolha é registrada em
  [`DECISOES.md`](../fundamentos/DECISOES.md).
- **Scripts de instalação são exceção, não regra.** O `pnpm` 10 **não executa**
  scripts de instalação das dependências por padrão (observado: "Ignored build
  scripts: @tailwindcss/oxide, esbuild"). Só os pacotes que **precisam** de script
  entram numa lista permitida (`onlyBuiltDependencies`), por decisão explícita
  ([`BUILD.md`](BUILD.md)).
- **Dependência nova passa pelos critérios** de
  [`PERFORMANCE.md`](PERFORMANCE.md#como-se-decide-uma-biblioteca), **mais** os de
  segurança: licença compatível; mantida (data da última publicação); **sem
  telemetria e sem script de instalação**; peso das dependências transitivas
  (`pnpm why`); **nome e publicador conferidos** (nomes parecidos com o de um
  pacote conhecido são o golpe mais comum); e o aviso de segurança do pacote, se
  houver.
- **Atualização é rotina, não evento.** Pacotes são atualizados em ritmo regular
  (mensal) e **sempre que** uma auditoria de produção acusa alto ou crítico —
  e a atualização passa pela suíte completa.
- **Nada de recurso de terceiro em tempo de execução** (seção 1): nenhum
  `<script src="https://…">`. Se um dia houver, vale a integridade de sub-recurso
  (`integrity=`) com a versão fixada.
- **Versões declaradas com `^` e travadas pelo lockfile.** A faixa permite o
  *patch* automático; o lockfile garante que ele só entra quando alguém o instala,
  revisa e testa.

**Por quê:** a pessoa que usa o aplicativo confia no **seu** código, e recebe
também o de **35 pacotes** que ela nunca viu (a árvore de produção deste projeto,
contada); quem constrói roda **506** na própria máquina. A cadeia de suprimentos é
o único lugar em que um terceiro executa código na máquina de quem usa **sem que
ninguém do projeto o tenha escrito**.

---

## 10. Riscos Conhecidos e Fora de Escopo

Esta tabela é o que o PR declara **abertamente**. Nenhum item abaixo foi
"resolvido" no desafio — todos dependem de infraestrutura ou de um servidor real, e
estão aqui para que o risco seja **conhecido e dimensionado**, não escondido.

| # | Risco | Por que fica em aberto | Mitigação recomendada | Impacto |
|---|---|---|---|---|
| 1 | **A API é aberta e não valida nada** — qualquer cliente cria, altera e apaga cenas, com qualquer formato | é o servidor de desenvolvimento do desafio | servidor real com autenticação e validação própria; o cliente nunca é a barreira ([seção 2](#2-o-cliente-não-é-a-barreira-de-segurança)) | **Alto** (num servidor real) |
| 2 | **Sem autenticação nem autorização — e, por isso, sem separação entre usuários**: todos veem e alteram o mesmo conjunto de cenas | a API do desafio é aberta; usuários independentes exigem uma camada de sessões no servidor | `Authorization: Bearer`, 401/403 tratados ([`API.md`](API.md#10-autenticação-autorização-e-fronteira)) | Alto |
| 3 | **CORS permissivo: o servidor reflete qualquer origem com credenciais** (verificado) | é o padrão do `json-server` | origens explícitas, por configuração, num servidor real (seção 8) | **Alto** se exposto |
| 4 | **Sem limite de taxa** — um cliente pode esgotar o servidor | é do servidor/gateway | limitação no proxy; o cliente trata `429` com `Retry-After` | Médio |
| 5 | **HTTPS/HSTS** | o TLS é terminado fora da aplicação | proxy com TLS atual, redirecionamento HTTP→HTTPS e `Strict-Transport-Security` | Alto em produção |
| 6 | **Cabeçalhos de segurança dependem do servidor de destino** | o aplicativo não controla o *host* | a fonte única (seção 6) e o contrato de implantação; o teste confere o `preview` | Alto se omitidos |
| 7 | **Dependências com avisos conhecidos** (13 de produção; 93 no total, 3 críticos) | exige atualização ou remoção, a decidir | seção 9: atualizar ou dispensar o `react-router`; auditoria no gate | Alto até corrigido |
| 8 | **Fonte de terceiro** (`fonts.googleapis.com`) | é do código inicial | autohospedar (seção 1) | Médio |
| 9 | **Mapas de fonte públicos** | `sourcemap: true` no código inicial | `sourcemap: 'hidden'` e não publicar (seção 4) | Médio |
| 10 | **Sem trilha de auditoria** de quem alterou o quê | não há identidade (item 2) e o servidor não registra | log no servidor; o `X-Request-Id` liga a ação do cliente ao log dele | Médio |
| 11 | **Detecção de conflito ausente**: a última gravação vence | o `json-server` não detecta | servidor com versão e `409` ([`API.md`](API.md#11-concorrência-idempotência-e-conflitos)) | Médio |
| 12 | **Cliente em navegador comprometido ou extensão maliciosa** | fora do alcance de uma aplicação web | CSP estrita reduz o dano; nada mais a fazer no código | Baixo |

> No PR, esta tabela entra como "O que não foi feito e por quê". Declarar o risco
> **mostra que ele foi identificado**; ocultá-lo é o que a revisão deveria
> penalizar.

---

## 11. As Verificações de Segurança

Um conjunto de **verificações** feitas **da mesma forma** no código inicial e no
resultado final. Cada uma é uma tentativa, e o resultado é **protegido** ou
**exposto**, com a evidência observada. Passar numa verificação **não prova
ausência de falha**.

**O baseline foi medido no código inicial** ([`02-baseline-seguranca.md`](../../medicoes/02-baseline-seguranca.md),
com o ambiente e o roteiro para repetir): das 10 verificações, **4 protegidas e 6
expostas**.

| Verificação | O que se tenta | Código inicial | Meta |
|---|---|---|---|
| `apis-perigosas` | `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`, `target="_blank"` sem `rel` | **protegido**: nenhuma ocorrência | protegido |
| `scripts-inline` | `<script>` sem `src` e `<style>` no HTML construído | **protegido**: 0 e 0 | protegido |
| `variaveis-publicas` | o que do ambiente vai ao pacote | **protegido**: só `VITE_API_URL` | protegido, com lista permitida |
| `poluicao-de-prototipo` | mesclar dado de fora em objeto | **protegido**: só *spread* de chaves próprias | protegido |
| `recursos-externos` | requisições a terceiros ao abrir a página | **exposto**: a fonte do Google | protegido |
| `mapas-de-fonte` | o que o build publica além do necessário | **exposto**: 2 mapas, 1,97 MB | protegido |
| `cabecalhos-de-seguranca` | cabeçalhos do servidor do aplicativo | **exposto**: nenhum | protegido |
| `dependencias-de-producao` | `pnpm audit --prod` | **exposto**: 13 (7 altos) | protegido: sem alto nem crítico |
| `dependencias-todas` | `pnpm audit` na árvore completa | **exposto**: 93 (3 críticos) | **relatado**, com dono e prazo para críticos |
| `cors-do-servidor` | origem arbitrária na API | **exposto**: reflete `evil.example` com credenciais | **risco aceito** (servidor de desenvolvimento, seção 10, item 3) |

Os dois que a meta **não fecha** são riscos **aceitos** do ambiente do desafio:
o CORS do servidor de desenvolvimento e a parte da árvore de dependências que é só
ferramenta de build. Todo o resto **deve** estar protegido no resultado final.

### Onde cada verificação vive

| Verificação | Mecanismo | Roda em |
|---|---|---|
| `apis-perigosas`, `recursos-externos` | **teste de arquitetura** sobre a árvore sintática (`noDangerousApis`, `noExternalResources`) | `pnpm test` (offline) |
| `scripts-inline`, `variaveis-publicas`, `mapas-de-fonte` | **roteiro sobre o build** (`pnpm check:build`): lê `dist/` | gate, depois de `pnpm build` |
| `cabecalhos-de-seguranca` | roteiro que sobe o `vite preview` e confere HTML **e** um arquivo de `/assets` | gate |
| `dependencias-de-producao`, `dependencias-todas` | `pnpm audit` (`pnpm security`) | gate (precisa de rede) |
| `poluicao-de-prototipo` | revisão + a regra "sem mesclagem recursiva" (seção 7) | revisão |
| `cors-do-servidor` | declarado como risco | tabela de riscos do PR |

**Verificado:** o protótipo do `noDangerousApis` acusou todos os usos perigosos
plantados e não acusou os corretos. Os roteiros sobre o build foram feitos à mão
nesta medição e **devem ser automatizados ao implementar**.

### O que as verificações não cobrem

- **Autenticação e autorização:** não existem (seção 10, itens 1 e 2).
- **O comportamento num navegador real:** a CSP e o estilo em linha de
  `@dnd-kit`/`@headlessui/react` precisam de conferência num navegador (seção 3).
- **O que não se vê no código:** a configuração do servidor de destino.
- **Cobertura de scanner:** uma ferramenta externa de varredura (como o OWASP ZAP
  em modo *baseline*) veria mais. Ela fica **fora do repositório**, como passo
  manual, para não trazer dependência ao projeto.

---

## Anti-Padrões

| Anti-padrão | Correto |
|---|---|
| Fonte, script ou estilo de CDN/terceiro (o código inicial) | tudo da própria origem; fonte autohospedada (seção 1) |
| Segredo em variável `VITE_*`, em código ou em teste | o cliente não guarda segredo; só configuração pública (seção 4) |
| Token em `localStorage` sem decisão | cookie `HttpOnly` do servidor, ou decisão registrada (seção 4) |
| `sourcemap: true` publicado em produção | `'hidden'`, sem publicar (seção 4) |
| `console.log(objeto)` / `String(error)` com dado do servidor | log pela porta, com campos nomeados e máscara (seção 5) |
| Corpo de resposta de erro no log ou na tela | método, caminho, status e código (seção 5) |
| Log persistido em `localStorage` | buffer em memória; persistir é decisão (seção 5) |
| CSP só no desenvolvimento, ou sem `connect-src` | a mesma fonte para `preview` e host; a política estrita em produção (seções 3 e 6) |
| `unsafe-inline` geral para "fazer funcionar" | a exceção mínima, registrada (seção 3) |
| `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function` | o caminho normal do React; `noDangerousApis` (seção 7) |
| `href`/`src` vindo de dado sem leitura | `new URL(…)` com protocolos `http:`/`https:` (seção 7) |
| `target="_blank"` sem `rel="noopener noreferrer"` | sempre com `rel` (seção 7) |
| Mesclagem recursiva de dado de fora | ler só as chaves conhecidas (seção 7) |
| Concatenar a URL com texto do usuário | `URL` e `URLSearchParams` (seção 7) |
| `mode: 'no-cors'` para "resolver" um erro de CORS | corrigir o servidor; o cliente não esconde o erro (seção 8) |
| Aceitar que o servidor reflete qualquer origem em produção | origens explícitas (seção 8) |
| Biblioteca inteira de roteamento para uma única rota, com avisos de produção | atualizar ou dispensar (seção 9) |
| Ignorar `pnpm audit` | auditoria no gate; alto/crítico de produção falha (seção 9) |
| Adicionar dependência sem checar nome, publicador, licença e script de instalação | critérios da seção 9 |
| Tratar a validação do cliente como segurança | o servidor valida; a do cliente é para a pessoa (seção 2) |
| Tratar a tabela de riscos como "resolvida" | declarar no PR o que ficou de fora (seção 10) |

---

## Checklist

Antes de abrir um PR que mexe em dependências, configuração, entrada, log ou
cabeçalhos:

- [ ] Nenhum recurso de terceiro foi acrescentado (script, estilo, fonte, imagem)?
- [ ] Nenhum segredo entrou em variável `VITE_*`, código, teste ou log?
- [ ] O build não publica mapas de fonte em produção, e só a URL da API está no pacote?
- [ ] A CSP vem da fonte única, tem `connect-src` com a origem da API, e o teste do `preview` passa?
- [ ] Nenhum uso de `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`, nem `target="_blank"` sem `rel`?
- [ ] Nenhum `href`/`src` vem de dado sem leitura, e nenhuma mesclagem recursiva de dado de fora?
- [ ] A URL de cada requisição é montada com `URL`/`URLSearchParams`?
- [ ] Nenhum `console.*` fora do adaptador de log, e nenhum corpo de resposta, `String(error)` ou pilha em log ou tela?
- [ ] Toda chamada usa `credentials: 'omit'`, e nenhuma usa `mode: 'no-cors'`?
- [ ] `pnpm audit --prod` não acusa alto nem crítico?
- [ ] Se adicionei dependência: licença, publicador, manutenção, script de instalação, telemetria e peso estão no PR?
- [ ] O `noDangerousApis`, o `noExternalResources` e o roteiro de build continuam passando?
- [ ] A tabela de riscos (seção 10) está no PR, com o que ficou de fora e por quê?

---

## Decisões Deste Documento

O consolidado está em [`DECISOES.md`](../fundamentos/DECISOES.md).

| Decisão | Alternativa descartada | Motivo |
|---|---|---|
| Nenhum recurso de terceiro em tempo de execução; **fonte autohospedada** (`@fontsource-variable/inter`) | fonte do Google no `index.html` | o código inicial envia IP e `User-Agent` a um terceiro, e a CSP precisaria abrir exceção |
| **CSP estrita por cabeçalho** em produção; o desenvolvimento usa o conjunto sem CSP | CSP também no desenvolvimento; CSP por `<meta>` | o servidor de desenvolvimento serve um script em linha, e a CSP por `<meta>` não cobre `frame-ancestors` |
| Cabeçalhos numa **fonte única** (`config/securityHeaders.ts`) usada pelo Vite e copiada para o destino | cabeçalhos escritos em dois lugares | uma CSP que só existe no desenvolvimento não protege ninguém |
| `sourcemap: 'hidden'` e não publicar os mapas | `sourcemap: true` | os mapas publicam todo o código original |
| Só configuração pública em `VITE_*`, com **lista permitida** verificada no build | confiar na revisão | tudo em `VITE_*` vai ao pacote público |
| `pnpm audit --prod` **falha o gate** em alto/crítico; a árvore completa é relatada | auditar só de vez em quando | 13 avisos de produção passaram despercebidos no código inicial |
| **Atualizar ou dispensar** `react-router-dom` (uma única rota) | manter a versão 7.6.1 | todos os avisos de produção estão nela |
| `pnpm` com scripts de instalação **bloqueados** e lista permitida explícita | permitir todos | script de instalação roda na máquina de quem constrói |
| Testes de arquitetura `noDangerousApis` e `noExternalResources` | confiar na revisão | o uso perigoso compila e funciona; só um teste o recusa |
| Mesclagem recursiva de dado de fora **proibida**; ler só as chaves conhecidas | biblioteca de mesclagem | verificado: a mesclagem ingênua polui `Object.prototype` |

---

**[Performance ←](PERFORMANCE.md)**
