# Medição 01 · Baseline de renderização do código inicial

Registro da medição de desempenho de renderização do **código inicial** do
desafio (já compilável, sem nenhuma correção funcional), feita **antes** de
refatorar. É a referência com que a refatoração será comparada
([`PERFORMANCE.md`](../padronizacao/qualidade/PERFORMANCE.md#8-medir-antes-de-otimizar)).

- Data: 2026-11-27
- Código medido: o projeto no estado do baseline compilável (`../original-snapshot/`
  mais as correções mínimas de compilação de `01-baseline-pontos-de-falha.md`)
- Ferramenta: Vitest + `jsdom` + React Testing Library + `React.Profiler`
- Execução: numa **cópia** do projeto; nenhum arquivo do projeto foi alterado

## Ambiente em que os números foram medidos

Um número só diz alguma coisa junto da máquina que o produziu.

| | |
|---|---|
| Máquina | Alienware 16 Aurora (AC16250), um **notebook** |
| Processador | Intel Core 5 210H: 12 threads, até 4,8 GHz, 12 MiB de cache L3 |
| Frequência da CPU | governador `powersave`: varia com a carga e a temperatura; não foi fixada |
| Memória | 15 GiB, com cerca de 11 GiB em uso pelo resto do sistema (editor, navegador) no momento da medição |
| Sistema | Arch Linux, kernel 7.3.6 |
| Node | v26.13.1 |
| Bibliotecas | React 19.1.0, Vite 6.3.5, Vitest 3.2.7, jsdom 31.0.1 |
| Build do React | **desenvolvimento** (o Vitest roda com `NODE_ENV=test`) |

## O que se mede

Para 100, 500 e 1000 cenas (distribuídas igualmente nas 5 etapas):

1. **Montar o quadro**: quantas vezes `Scene` e `Modal` são renderizados, quantos nós de
   DOM existem, quantos *commits* o React fez e quanto tempo de renderização o
   `Profiler` registrou.
2. **Atualizar UMA cena** (abrir a primeira, mudar o título e salvar): quantos
   `Scene` e `Modal` são renderizados **por causa dessa única mudança**, e o tempo.

Os contadores envolvem os componentes `Scene` e `Modal` num invólucro **só nesta
cópia de medição** (`vi.mock`), o que é aceito aqui porque é uma ferramenta de
medição e não um teste da suíte
([`TESTES.md`](../padronizacao/qualidade/TESTES.md#12-fake-mock-ou-servidor-real--qual-substituto-em-qual-fronteira)).

## Resultados

Contagens são **exatas e idênticas em todas as execuções**. Tempos são a **mediana**
(com a faixa entre parênteses) de 5 execuções para 100 cenas e de 3 para 500 e 1000.

### Montar o quadro

| Cenas | `Scene` renderizados | `Modal` renderizados | Nós de DOM | Commits | Tempo de renderização (ms) |
|---|---|---|---|---|---|
| 100 | 100 | 100 | 544 | 6 | 19,5 (15,8 a 96,3) |
| 500 | 500 | 500 | 2.544 | 6 | 89,3 (76,3 a 108,5) |
| 1000 | 1000 | 1000 | 5.044 | 6 | 150,9 (146,1 a 156,6) |

### Atualizar uma única cena

| Cenas | `Scene` renderizados | `Modal` renderizados | Commits | Tempo de renderização (ms) |
|---|---|---|---|---|
| 100 | **100** | **100** | 3 a 4 | 12,0 (11,5 a 28,8) |
| 500 | **500** | **500** | 3 a 4 | 50,3 (49,5 a 51,3) |
| 1000 | **1000** | **1000** | 4 a 5 | 104,8 (104,7 a 129,0) |

## O que isto significa

- **Mudar uma cena renderiza todas as cenas e todos os modais.** O custo de uma
  edição é **linear no tamanho do quadro**: com 1000 cenas, uma edição custa
  cerca de 105 ms de renderização, mesmo no build de desenvolvimento.
- **Há um `Modal` montado por cena** (100 cenas, 100 modais; 1000 e 1000), embora
  só um possa estar aberto. É o P1 do baseline, agora com número.
- **O DOM cresce 5 nós por cena** (544, 2.544 e 5.044: `5 × cenas + 44`).
- **Vale o relativo, não o absoluto.** O `jsdom` não tem layout nem pintura, e o
  build é o de desenvolvimento: os milissegundos **não** são os de um navegador.
  O que se compara depois são as **contagens** (que são exatas) e a razão entre
  os tempos.

## Outros números do baseline

| O que | Valor |
|---|---|
| Pacote de produção (`vite build`): JavaScript principal | 399,46 kB (gzip 128,96 kB) |
| Pacote de produção: chunk `vendor` | 11,87 kB (gzip 4,24 kB) |
| Pacote de produção: CSS | 20,66 kB (gzip 4,61 kB) |
| `GET /scenes` (100 cenas), bytes brutos | 23.394 |
| `GET /scenes` com `Accept-Encoding: gzip` | 3.035 |
| `GET /scenes?step=1` (20 cenas) | 4.748 |
| `GET /scenes?step=1&_page=1&_limit=5` | cabeçalho `X-Total-Count: 20` e `Link` com `first`/`next`/`last` |
| `_fields` (escolher campos) | **não suportado** pelo `json-server` 0.17.4: devolve o registro inteiro |
| Cabeçalhos de cache da API | `Cache-Control: no-cache` e `ETag` fraco |

## Como repetir

Copie o projeto para uma pasta de trabalho, coloque o arquivo abaixo na raiz
dela como `measure.test.tsx` e rode `npx vitest run measure.test.tsx`. Depois da
refatoração os caminhos dos módulos mudam (`Scene` e `Modal` deixam de existir
como estão); o roteiro é então adaptado para contar as peças equivalentes, mantendo
**o mesmo cenário** (montar com 100, 500 e 1000 cenas e editar uma delas).

```tsx
import { Profiler, type ProfilerOnRenderCallback } from 'react';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';

import { ProductionProvider } from './src/contexts/production';
import Studio from './src/pages/Studio';
import seed from './data/api.json';

type Counters = { scene: number; modal: number };
const counters: Counters = { scene: 0, modal: 0 };
(globalThis as unknown as { __counters: Counters }).__counters = counters;

vi.mock('./src/components/scene/index.tsx', async (importOriginal) => {
  const mod = await importOriginal<typeof import('./src/components/scene/index.tsx')>();
  const Original = mod.Scene;
  const Counted = (props: Parameters<typeof Original>[0]) => {
    (globalThis as unknown as { __counters: Counters }).__counters.scene++;
    return <Original {...props} />;
  };
  return { ...mod, Scene: Counted };
});
vi.mock('./src/components/modal/index.tsx', async (importOriginal) => {
  const mod = await importOriginal<typeof import('./src/components/modal/index.tsx')>();
  const Original = mod.Modal;
  const Counted = (props: Parameters<typeof Original>[0]) => {
    (globalThis as unknown as { __counters: Counters }).__counters.modal++;
    return <Original {...props} />;
  };
  return { ...mod, Modal: Counted };
});

const makeScenes = (n: number) =>
  Array.from({ length: n }, (_v, i) => ({
    ...seed.scenes[i % seed.scenes.length]!,
    id: String(i + 1),
    title: `Cena ${i + 1}`,
    step: (i % 5) + 1,
  }));

const stubApi = (n: number) =>
  vi.stubGlobal('fetch', vi.fn(async (url: string, init?: RequestInit) => {
    const json = (b: unknown, s = 200) => new Response(JSON.stringify(b), { status: s, headers: { 'Content-Type': 'application/json' } });
    if (init?.method === 'POST') return json({});
    if (String(url).endsWith('/productions')) return json(seed.productions);
    if (String(url).endsWith('/scenes')) return json(makeScenes(n));
    return json({}, 404);
  }));

let renderMs = 0;
let commits = 0;
const onRender: ProfilerOnRenderCallback = (_id, _phase, actualDuration) => { renderMs += actualDuration; commits++; };

const runOnce = async (n: number) => {
  stubApi(n);
  counters.scene = 0; counters.modal = 0; renderMs = 0; commits = 0;
  render(<Profiler id="app" onRender={onRender}><ProductionProvider><Studio /></ProductionProvider></Profiler>);
  await userEvent.click(await screen.findByText('Ir para produção'));
  await screen.findByText(`Cena ${n}`, {}, { timeout: 60000, interval: 5 });
  const mount = { sceneRenders: counters.scene, modalRenders: counters.modal, renderMs, commits, domNodes: document.querySelectorAll('*').length };

  // abre a primeira cena, edita o título e salva: o único estado que muda é UMA cena
  await userEvent.click(screen.getByText('Cena 1'));
  const input = await screen.findByDisplayValue('Cena 1');
  fireEvent.change(input, { target: { value: 'Editada' } });
  const before = { scene: counters.scene, modal: counters.modal, ms: renderMs, commits };
  await userEvent.click(screen.getByRole('button', { name: 'Salvar' }));
  await waitFor(() => expect(screen.getAllByText('Editada').length).toBeGreaterThan(0), { timeout: 60000, interval: 5 });
  const update = { sceneRenders: counters.scene - before.scene, modalRenders: counters.modal - before.modal, renderMs: renderMs - before.ms, commits: commits - before.commits };
  cleanup();
  return { mount, update };
};

const median = (xs: number[]) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)]!;
const results: Record<string, unknown> = {};

afterEach(() => { vi.unstubAllGlobals(); });

describe.each([[100, 5], [500, 3], [1000, 3]])('baseline com %i cenas', (n, reps) => {
  it(`mede ${reps} execuções`, async () => {
    const runs = [];
    for (let r = 0; r < reps; r++) runs.push(await runOnce(n));
    const row = {
      mountSceneRenders: runs.map((x) => x.mount.sceneRenders),
      mountModalRenders: runs.map((x) => x.mount.modalRenders),
      mountCommits: runs.map((x) => x.mount.commits),
      domNodes: runs.map((x) => x.mount.domNodes),
      mountRenderMsMedian: +median(runs.map((x) => x.mount.renderMs)).toFixed(1),
      mountRenderMsRange: [Math.min(...runs.map((x) => x.mount.renderMs)), Math.max(...runs.map((x) => x.mount.renderMs))].map((v) => +v.toFixed(1)),
      updateSceneRenders: runs.map((x) => x.update.sceneRenders),
      updateModalRenders: runs.map((x) => x.update.modalRenders),
      updateCommits: runs.map((x) => x.update.commits),
      updateRenderMsMedian: +median(runs.map((x) => x.update.renderMs)).toFixed(1),
      updateRenderMsRange: [Math.min(...runs.map((x) => x.update.renderMs)), Math.max(...runs.map((x) => x.update.renderMs))].map((v) => +v.toFixed(1)),
    };
    results[n] = row;
    console.log(`RESULT ${n} ${JSON.stringify(row)}`);
    expect(true).toBe(true);
  }, 600000);
});
```
