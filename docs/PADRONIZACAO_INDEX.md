# Padronização do Projeto

Regras de código, qualidade e entrega do **Studio Flow**: React 19, TypeScript 6,
Vite 8, pnpm 10 e Node 26. Cada documento define uma parte, e o
[`DECISOES.md`](padronizacao/fundamentos/DECISOES.md) registra o que foi escolhido
e o que foi descartado.

**Premissa do projeto:** a arquitetura, a versão do React e as bibliotecas **não
estão presas** ao que o código inicial usa — trocar ou remover é permitido, com
registro. As regras existem para que, com muita gente trabalhando ao mesmo tempo,
**a dependência entre pessoas seja entre peças prontas**, e não entre edições de um
mesmo arquivo: por isso a granularidade é alta e os limites de condicional são
rígidos.

> Os documentos foram escritos **antes** do código de correção, a partir do estado
> **medido** do código inicial (ver [Evidências](#evidências-o-estado-inicial)). Onde
> um exemplo divergir do que se construir, vale o texto conceitual, e o exemplo é
> corrigido quando se notar. O que foi **verificado em execução** está marcado como
> tal em cada documento; o que não foi, está dito.

## Fundamentos

| Documento | Assunto |
|---|---|
| [`ESTRUTURA.md`](padronizacao/fundamentos/ESTRUTURA.md) | camadas, regra de dependência, um export por arquivo e onde mora cada peça |
| [`DECISOES.md`](padronizacao/fundamentos/DECISOES.md) | as escolhas, as bibliotecas, as versões fixadas e o que está em aberto |

## Código

| Documento | Assunto |
|---|---|
| [`CONDICIONAIS.md`](padronizacao/codigo/CONDICIONAIS.md) | como eliminar `if`: a hierarquia de 12 níveis e o limite por função |
| [`VALORES.md`](padronizacao/codigo/VALORES.md) | tipos de valor, identificadores, datas civis, relógio e ausência |
| [`DOCUMENTACAO.md`](padronizacao/codigo/DOCUMENTACAO.md) | TSDoc, comentários e READMEs por camada |
| [`INTERFACE.md`](padronizacao/codigo/INTERFACE.md) | acessibilidade (WCAG 2.2 AA), componentes, tokens, textos e arrastar |

## Qualidade

| Documento | Assunto |
|---|---|
| [`API.md`](padronizacao/qualidade/API.md) | contrato com o servidor, verbos, paginação e dados |
| [`ERROS.md`](padronizacao/qualidade/ERROS.md) | erro como dado, categorias, códigos e as duas portas de conversão |
| [`VALIDACAO.md`](padronizacao/qualidade/VALIDACAO.md) | validação de entrada e leitura de respostas como `unknown` |
| [`PERFORMANCE.md`](padronizacao/qualidade/PERFORMANCE.md) | renderização, paginação, pacote e orçamento |
| [`SEGURANCA.md`](padronizacao/qualidade/SEGURANCA.md) | CSP, terceiros, segredos e cadeia de suprimentos |
| [`TESTES.md`](padronizacao/qualidade/TESTES.md) | a suíte como contrato; baseline × contrato; servidor real |
| [`BUILD.md`](padronizacao/qualidade/BUILD.md) | Node, pnpm, toolchain fixada, avisos como erro e artefato |
| [`CICD.md`](padronizacao/qualidade/CICD.md) | pipeline de CI, gate de merge e implantação |

## Runtime e Entrega

| Documento | Assunto |
|---|---|
| [`ASSINCRONIA.md`](padronizacao/runtime/ASSINCRONIA.md) | corrida de respostas, cancelamento, otimismo e estado global |
| [`OBSERVABILIDADE.md`](padronizacao/runtime/OBSERVABILIDADE.md) | log, correlação por gesto, mascaramento e diagnóstico |
| [`COMMITS.md`](padronizacao/runtime/COMMITS.md) | Conventional Commits, branches, PRs e o plano de commits |

## Evidências: o Estado Inicial

A comparação **antes × depois** do desafio se apoia nestes registros, feitos sobre
o código inicial **antes** de qualquer correção funcional:

| Documento | O que registra |
|---|---|
| [`01-baseline-pontos-de-falha.md`](01-baseline-pontos-de-falha.md) | falhas de compilação, de lint e os bugs, listados e não listados no enunciado |
| [`02-testes-baseline-e-contrato.md`](02-testes-baseline-e-contrato.md) | testes de **baseline** (passam hoje e documentam o defeito) e de **contrato** (falham hoje e passam no fim) |
| [`medicoes/01-baseline-renderizacoes.md`](medicoes/01-baseline-renderizacoes.md) | contagem de renderizações, com o script |
| [`medicoes/02-baseline-seguranca.md`](medicoes/02-baseline-seguranca.md) | auditoria de dependências, cabeçalhos e terceiros |
| [`medicoes/03-baseline-acessibilidade.md`](medicoes/03-baseline-acessibilidade.md) | resultado do `axe-core` e dos problemas de teclado |

## Por onde começar

- **Vai escrever código:** [`ESTRUTURA.md`](padronizacao/fundamentos/ESTRUTURA.md),
  depois [`CONDICIONAIS.md`](padronizacao/codigo/CONDICIONAIS.md) e
  [`VALORES.md`](padronizacao/codigo/VALORES.md).
- **Vai mexer em tela:** [`INTERFACE.md`](padronizacao/codigo/INTERFACE.md) e
  [`ASSINCRONIA.md`](padronizacao/runtime/ASSINCRONIA.md).
- **Vai mexer em chamada ao servidor:** [`API.md`](padronizacao/qualidade/API.md),
  [`ERROS.md`](padronizacao/qualidade/ERROS.md) e
  [`VALIDACAO.md`](padronizacao/qualidade/VALIDACAO.md).
- **Vai abrir um PR:** [`COMMITS.md`](padronizacao/runtime/COMMITS.md) e
  [`CICD.md`](padronizacao/qualidade/CICD.md).
- **Vai adicionar uma biblioteca:** [`DECISOES.md`](padronizacao/fundamentos/DECISOES.md)
  e [`BUILD.md`](padronizacao/qualidade/BUILD.md).
- **Quer saber o que ainda não está decidido:**
  [`DECISOES.md`](padronizacao/fundamentos/DECISOES.md#6-decisões-em-aberto).
