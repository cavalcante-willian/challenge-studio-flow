# 01 · Baseline: pontos de falha do projeto original

Registro do estado do projeto **antes de qualquer correção funcional**.
Serve de referência para comparar os testes e o comportamento "antes × depois".

- Data da análise: 2026-11-27
- Cópia intacta do original (somente leitura, para diff): `../original-snapshot/` (um nível acima do projeto)
- O `.git` foi removido de propósito para não afetar o repositório remoto original.
- Ambiente: Node v26, pnpm 10 (via `npx pnpm@10`), `pnpm install --frozen-lockfile` sem erros.

---

## A. Falhas de compilação (bloqueiam `pnpm build`)

Estado original: `tsc -b` falha, então `pnpm build` não gera nada.

| ID | Arquivo | Problema | Correção mínima aplicada no "baseline compilável" |
|----|---------|----------|---------------------------------------------------|
| C1 | `src/components/button/index.tsx:42` | `;` solto dentro do `return (...)` do JSX (erro de sintaxe, TS1005) | Removido o `;` |
| C2 | `button/index.tsx:34` | `ButtonHTMLAttributes` e `VariantProps` sem argumento de tipo | `ButtonHTMLAttributes<HTMLButtonElement>`, `VariantProps<typeof buttonVariants>` |
| C3 | `src/components/input/index.tsx:28` | `Omit` e `VariantProps` sem argumento de tipo | `Omit<InputHTMLAttributes<HTMLInputElement>, "size">`, `VariantProps<typeof inputVariants>` |
| C4 | `src/components/modal/index.tsx:15` | `Record` sem argumentos, então `Object.entries` devolve `unknown` (erro também na linha 143) | `Record<number, string>` |
| C5 | `src/contexts/production.tsx:61` | `Promise` sem argumento | `Promise<void>` |
| C6 | `vite.config.ts:22` | `manualChunks` referencia `daisyui`, que não está instalado nem é usado. O `vite build` falha com `Could not resolve entry module "daisyui"` | Removida a entrada `tailwind` |

Total: 1 erro de sintaxe + 17 erros de tipo (`tsc`) + 1 erro de build (`vite`).
Depois das correções C1 a C6: `tsc -b` limpo e `vite build` OK.

Nenhuma dessas correções altera comportamento. Elas só permitem compilar.

---

## B. Lint

- `eslint .` no original: **442 erros**, 440 deles auto-corrigíveis, quase todos de formatação
  (`prettier/prettier`, `semi`, `comma-dangle`, aspas). Arquivos misturam dois estilos
  (aspas simples + `;` versus aspas duplas sem `;`).
- Único erro de regra "real": `src/main.tsx:6` (`no-non-null-assertion`).
- Nesta etapa o lint **não foi corrigido** (de propósito, para não poluir o diff do baseline).

---

## C. Bugs funcionais listados no README

| # | Bug | Causa raiz encontrada | Local |
|---|-----|-----------------------|-------|
| B1 | Move para qualquer etapa | `handleDragEnd` só rejeita `fromStep === toStep`. O reducer `MOVE_SCENE` não valida nada | `pages/Studio/index.tsx:52-71`, `reducers/scenes.ts` |
| B2 | Modal lista todos os status | `<select>` renderiza `Object.entries(steps)` inteiro | `components/modal/index.tsx:136-146` |
| B3 | Coluna "pisca" no hover | `disabled` está em `useState` e é recalculado em `useEffect` a partir de `over`. `disabled` é devolvido ao `useDroppable`, o que muda `over`, num loop de feedback | `components/column/index.tsx:17-41` |
| B4 | Aceita data no passado | `handleChange` só testa `Invalid Date`, e os dois ramos do `if` fazem a mesma coisa. Sem `min` no input | `modal/index.tsx:27-39` |
| B5 | Erro de API silencioso | `handleSave` sem `try/catch`, sem checar `response.ok`, chama `onUpdate` e `onClose` sempre | `modal/index.tsx:41-61` |

---

## D. Bugs e problemas **não** listados no README

### Persistência e dados

| ID | Problema | Local |
|----|----------|-------|
| D1 | `POST /scenes/:id` no save: o json-server espera `PUT`/`PATCH`. Provável origem do 404 citado no B5 | `modal:46` |
| D2 | O drag-and-drop só altera o estado local, nunca chama a API. A mudança se perde ao recarregar | `Studio:64`, `reducers/scenes.ts` |
| D3 | Se o `fetch` lançar exceção, `isSaving` fica `true` para sempre (botão preso em "Salvando...") | `modal:44-60` |
| D4 | `version: Math.random()` no payload: sem sentido como controle de concorrência | `modal:54` |
| D5 | `columnId` é redundante com `step` e **está errado em 95 das 100 cenas** do `api.json` (só as 5 primeiras batem). O campo nunca é usado para decidir a coluna | `data/api.json`, `Scene`, `reducers/scenes.ts` |
| D6 | **As 100 cenas têm `recordDate` no passado.** Ao corrigir B4, toda cena existente fica inválida para edição, e é preciso decidir a regra: validar só quando a data é alterada, ou atualizar o seed | `data/api.json` |
| D7 | Cenas sem `productionId`: toda produção mostraria todas as cenas | `data/api.json`, `Studio:84` |
| D8 | `/steps` existe na API e é ignorado. Os rótulos estão duplicados em `Studio` e `Modal` | `Studio:22`, `modal:15` |

### Estado e UI

| ID | Problema | Local |
|----|----------|-------|
| D9 | `useState(scene)` no Modal só lê a prop na montagem: o modal edita dados velhos se a cena mudar | `modal:24` |
| D10 | `state.loading` e `state.error` das cenas nunca são exibidos. Se `/scenes` ou `/productions` falhar, a tela fica vazia sem aviso | `Studio:80-110`, `contexts/production.tsx` |
| D11 | `deselectProduction` despacha `initialState.productions[0]`, que é `undefined`. Funciona por acidente | `contexts/production.tsx:94` |
| D12 | O listener de `storage` é adicionado a cada montagem e nunca removido, e nada grava no `localStorage` | `contexts/production.tsx:101` |
| D13 | `active.id === over.id` nunca é verdadeiro (cena × coluna): checagem inútil | `Studio:57` |
| D14 | Header: "Pesquisar" e "Criar" são decorativos | `components/header` |
| D15 | Sem error boundary. `main.tsx` usa `!` | `main.tsx` |
| D16 | Acessibilidade: `<li onClick>` no Card (sem teclado) e `key={label}` | `components/card` |

### Performance

| ID | Problema | Local |
|----|----------|-------|
| P1 | **Cada `Scene` monta seu próprio `Modal`** (Headless UI Dialog + Transition): 100 cenas = 100 modais no DOM | `Scene:93-100` |
| P2 | `Scene` não é memoizado e `onUpdate` é nova função a cada render: qualquer mudança re-renderiza todas as cenas | `Scene`, `Studio:159` |
| P3 | `Studio` filtra `state.scenes` 2× por coluna a cada render (10 passadas sobre o array) | `Studio:154-158` |
| P4 | `heavyComputation` é só `trim()` dentro de `useMemo`: custo sem benefício | `Scene:21-44` |
| P5 | Durante o drag, `Scene` retorna outra árvore (sem Modal) e remonta, perdendo estado local | `Scene:77` |
| P6 | Sem virtualização de lista | `Column` |

---

## E. Resumo de contagem

| Categoria | Qtde |
|-----------|------|
| Compilação (corrigidos no baseline) | 6 |
| Bugs do README | 5 |
| Bugs/problemas adicionais (D) | 16 |
| Performance (P) | 6 |
| Lint | 442 (440 auto-corrigíveis) |

## F. Próximos passos

1. Configurar `vitest` + `jsdom` + Testing Library.
2. Escrever os **testes de caracterização** (passam no baseline e documentam os bugs B1 a B5, D2, D3, D6).
3. Escrever os **testes de contrato** (comportamento correto: falham no baseline).
4. Só então corrigir, em passos pequenos, e comparar os resultados.
