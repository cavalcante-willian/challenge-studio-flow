# 02 · Testes: baseline (caracterização) e contrato

Infra: `vitest` 3 + `jsdom` + Testing Library (`react`, `user-event`, `jest-dom`) + `@types/node`.
Setup em `src/test/` (`setup.ts`, `factories.ts`, `helpers.tsx`, `studio.tsx`).
`VITE_API_URL` nos testes = `http://api.test` (definido em `vite.config.ts`, bloco `test`).

## Scripts

| Comando | O que roda |
|---------|-----------|
| `pnpm test` | tudo |
| `pnpm test:baseline` | caracterização: **deve passar** no código original |
| `pnpm test:contract` | contrato: **deve falhar** no original e passar no final |

## Duas famílias de teste

- **Baseline** (`src/__tests__/baseline/`): fixam o comportamento **atual**, bugs inclusos. Cada teste cita o ID do bug (B/D).
  Ao corrigir um bug, o teste baseline correspondente passa a falhar de propósito. Ele deve ser removido ou invertido,
  e a mudança fica registrada como evolução.
- **Contrato** (`src/__tests__/contract/`): o comportamento **correto** segundo o README.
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
- Funcionalidades novas (criar cena, reordenar) ainda não têm testes. Serão escritos antes da implementação.

## Observações

- `userEvent.click` no `Salvar` com `fetch` rejeitado gera `unhandledRejection` no código original. O helper
  `swallowUnhandledRejections()` evita que isso derrube a suíte. No código final esse helper não deve ser necessário.
- As cópias de referência do original estão em `../original-snapshot/`.
