# 02 · Testes: baseline (caracterização) e contrato

Infra: `vitest` 3 + `jsdom` + Testing Library (`react`, `user-event`, `jest-dom`) + `@types/node`.
Setup em `src/test/` (`setup.ts`, `factories.ts`, `helpers.tsx`, `studio.tsx`).
`VITE_API_URL` nos testes = `http://api.test` (definido em `vite.config.ts`, bloco `test`).

## Scripts

| Comando | O que roda |
|---------|-----------|
| `pnpm test` | tudo, com o gate de cobertura |
| `pnpm test:legacy` | só `tests/legacy/`: o código original, extraído do histórico do git durante a execução |

O código original não está mais na árvore. Antes de cada execução ele é extraído do histórico para uma
pasta de cache e, ao terminar, a pasta é apagada (ver [`TESTES.md`](padronizacao/qualidade/TESTES.md)).

## Três grupos de teste

- **Baseline** (`tests/legacy/baseline/`): fixam o comportamento **atual** do original, bugs inclusos. Cada teste
  cita o ID do bug (B/D). Passam contra a cópia extraída.
- **Paridade** (`tests/legacy/parity/`): o comportamento **correto** segundo o README, dito uma vez e executado contra
  o código original e contra o novo. No original, onde o defeito persiste, o caso é falha esperada (`it.fails`);
  no novo, tudo passa.
- **Defeitos conhecidos** (`tests/legacy/known-defects/`): o que o original faz errado e o código novo trata de
  outro jeito. Também falhas esperadas.
  Convenção de UI assumida: mensagens de erro em elemento com `role="alert"`.

## Resultado no baseline compilável (2026-11-27)

`tsc -b` limpo · `vitest run`: **33 testes, 19 passam, 14 falham (todos de contrato, como esperado)**.

### Baseline: 17/17 passam

| Arquivo | Teste | Documenta |
|---------|-------|-----------|
| reducer | `MOVE_SCENE` aceita 1→5 | B1 |
| reducer | `MOVE_SCENE` aceita 3→1 | B1 |
| reducer | avança 1 etapa; não altera outras cenas; `UPDATE_SCENE`; `SET_SCENES`; `SET_ERROR` não zera `loading` | caminho feliz |
| modal | select lista as 5 etapas | B2 |
| modal | aceita data passada e salva | B4 |
| modal | usa `POST /scenes/:id` | D1 |
| modal | com 404 chama `onUpdate` e fecha, sem `alert` | B5 |
| modal | `fetch` lança, botão preso em "Salvando..." | D3 |
| modal | nova prop `scene` não é refletida | D9 |
| modal | renderiza os campos | caminho feliz |
| studio | agrupa nas 5 colunas com contagem | caminho feliz |
| studio | `/scenes` falha, sem mensagem | D10 |
| studio | cenas sem `productionId` aparecem na produção | D7 |

### Contrato: 14 falham, 2 passam (esperado)

| Teste | Baseline | Bug |
|-------|----------|-----|
| avança para a próxima etapa | passa (controle) | B1 |
| não permite pular (1→3, 1→5, 2→5) | **falha** ×3 | B1 |
| não permite voltar (2→1, 3→1, 5→4) | **falha** ×3 | B1 |
| última etapa não avança além de 5 | **falha** | B1 |
| select só com etapa atual e próxima (step 2) | **falha** | B2 |
| select na etapa 5 sem etapa seguinte | **falha** | B2 |
| rejeita data passada sem chamar API | **falha** | B4 |
| aceita data de hoje | passa (controle) | B4 |
| salva com PATCH/PUT | **falha** | D1 |
| erro 404: mostra `alert`, não chama `onUpdate`, não fecha | **falha** | B5 |
| falha de rede: mostra `alert` e libera o botão | **falha** | D3 |
| `/scenes` falha: mostra `alert` | **falha** | D10 |

## Limitações conhecidas (o que os testes NÃO cobrem)

- **B3 (coluna piscando)** e **D2 (drag não persiste)**: dependem de geometria e eventos de ponteiro reais
  (`dnd-kit` em jsdom não tem layout). Cobertura prevista: teste do reducer para a regra, e verificação manual
  ou E2E (Playwright) para o visual.
- **Performance (P1 a P6)**: não há teste automatizado ainda. Previsto: contagem de renders (`React.Profiler`) com 100+ cenas.
- **Decisão pendente (D6)**: as 100 cenas do seed têm `recordDate` no passado. O contrato de B4 testa só a
  **seleção de nova data no passado**, e não define o que ocorre ao salvar uma cena antiga sem mexer na data.
  Isso precisa ser decidido e testado.
- Criar cena e reordenar não existem no original, e por isso não entram na bateria comum; os testes delas estão
  em `tests/`, ao lado do código novo.

## Observações

- `userEvent.click` no `Salvar` com `fetch` rejeitado gera `unhandledRejection` no código original. O helper
  `swallowUnhandledRejections()` evita que isso derrube a suíte. No código final esse helper não deve ser necessário.
- As cópias de referência do original estão em `../original-snapshot/`.
