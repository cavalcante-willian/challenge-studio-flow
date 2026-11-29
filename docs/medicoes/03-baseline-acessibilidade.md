# Medição 03 · Baseline de acessibilidade e de interface do código inicial

Registro das verificações de **acessibilidade e de interface** feitas no **código
inicial** do desafio (já compilável, sem nenhuma correção funcional), **antes** de
refatorar. É a referência com que o resultado final será comparado
([`INTERFACE.md`](../padronizacao/codigo/INTERFACE.md#13-testes-de-interface)).

- Data: 2026-11-27
- Alvo: o projeto no estado do baseline compilável; tudo rodou numa **cópia**
- Ferramentas: `axe-core` 4.14.1 (instalado à parte), Vitest + `jsdom` + React
  Testing Library, e um cálculo de contraste sobre os tokens do tema
- Ambiente: o mesmo de [`01-baseline-renderizacoes.md`](01-baseline-renderizacoes.md)

## Limites desta medição (leia antes dos números)

- O `jsdom` **não calcula layout nem cor**: a regra de **contraste** do `axe` fica
  desligada, e o contraste foi medido à parte, **a partir dos tokens** do tema.
- **Leitor de tela, zoom, reflow e a experiência real de arrastar não foram
  medidos**: dependem de navegador e de pessoa. Entram na verificação manual.
- O `axe` automático encontra **uma parte** dos problemas de acessibilidade
  (a literatura costuma dizer cerca de um terço); **passar nele não prova
  acessibilidade**.
- Os testes de teclado usam eventos do `jsdom` (`user-event`), e **não** um
  navegador real.

## Resultados

### Auditoria automática (`axe-core`, no aplicativo inteiro, com o `Layout`)

Regras: WCAG 2.0, 2.1 e 2.2 (A e AA) e boas práticas; contraste desligado.

| Tela | Violações | Detalhe |
|---|---|---|
| Quadro | **2** | `button-name` (crítica) ×1: o botão de voltar só tem um ícone; `region` (moderada) ×1: um nó fora dos marcos da página (não investigado) |
| Modal aberto | **5** | `button-name` (crítica) ×2 (voltar e fechar, só ícone); **`label` (crítica) ×5**: os cinco campos de texto sem rótulo associado; **`select-name` (crítica) ×1**: o seletor de status sem nome; `heading-order` (moderada) ×1; `region` ×1 |

### Outras verificações

| O que | Resultado |
|---|---|
| `lang` do documento | **`en`**, com todo o conteúdo em português |
| Cabeçalhos de nível 1 | **2** `<h1>` na página (o do cabeçalho e o título da produção) |
| Marcos da página | `header`, `nav` e `main`, um de cada |
| Rótulo dos campos do modal | `getByLabelText("Título")` e `getByLabelText("Status")` **não encontram** o campo: o texto é um `<h4>`, e não um `<label>` |
| Papel do modal | `role="dialog"` e `aria-modal="true"` (vêm da biblioteca de diálogo) |
| Foco ao fechar o modal com Esc | **volta ao cartão** que o abriu |
| Cartão | `div` com `role="button"`, `tabindex="0"`, `aria-roledescription="draggable"` |
| **Enter no cartão** | **não abre** o modal |
| **Espaço no cartão** | **não abre** o modal |
| Instruções de arrastar (leitor de tela) | existem, **em inglês**: "To pick up a draggable item, press the space bar…" — mas o aplicativo só tem o sensor de **ponteiro**, então **a instrução anuncia um recurso que não existe** |
| Região viva (`aria-live`) do `dnd-kit` | existe, com os anúncios **em inglês** |
| Cores fora dos tokens | **11** ocorrências em `components/card` (`bg-[#232329]`, `text-white`, `*-zinc-*`) |
| `useId` do React 19.1 | gera `«r8»`; o rótulo associa o campo normalmente |
| `ref` como propriedade (sem `forwardRef`) | funciona no React 19 |

### Contraste dos tokens (WCAG 2.2: texto ≥ 4,5:1; componente de interface ≥ 3:1)

O aplicativo usa **sempre o tema escuro** (`class="dark"` fixo no `<html>`); o tema
claro existe nos tokens, mas nunca é aplicado.

| Par | Razão | Mínimo | |
|---|---|---|---|
| ESCURO texto da página (`foreground`/`background`) | 19,09 | 4,5 | ok |
| ESCURO texto da coluna (`foreground`/`secondary`) | 13,95 | 4,5 | ok |
| ESCURO contador da coluna (`muted-foreground`/`muted`) | 5,70 | 4,5 | ok |
| ESCURO texto secundário (`muted-foreground`/`background`) | 7,80 | 4,5 | ok |
| ESCURO cartão (`accent` sobre `primary`) | 13,95 | 4,5 | ok |
| ESCURO botão destrutivo | 9,56 | 4,5 | ok |
| ESCURO botão padrão | 17,04 | 4,5 | ok |
| **ESCURO borda de coluna e de campo (`border`/`background`)** | **1,37** | 3 | **falha** |
| ESCURO anel de foco (`ring`/`background`) | 13,46 | 3 | ok |
| CLARO texto secundário (`muted-foreground`/`background`) | 4,75 | 4,5 | ok |
| CLARO contador (`muted-foreground`/`muted`) | 4,34 | 4,5 | **falha** |
| CLARO botão destrutivo | 3,59 | 4,5 | **falha** |
| CLARO borda (`border`/`background`) | 1,23 | 3 | **falha** |

## Como repetir

Instale o `axe-core` numa pasta de trabalho (`npm i axe-core`), copie o projeto
para outra, coloque o arquivo abaixo na raiz como `a11y-baseline.test.tsx`,
ajuste o caminho do `axe-core` e rode `npx vitest run a11y-baseline.test.tsx`.

```tsx
import { useId, type Ref } from 'react';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRequire } from 'node:module';
import { describe, expect, it, vi } from 'vitest';
import App from './src/App';
import seed from './data/api.json';

// axe-core instalado à parte: `npm i axe-core` numa pasta de trabalho
const require = createRequire('/CAMINHO/DA/PASTA/COM/axe-core/');
const axe = require('axe-core');
const log = (...a: unknown[]) => console.log('RESULT', ...a);

const stubApi = () => vi.stubGlobal('fetch', vi.fn(async (url: string) => {
  const json = (b: unknown) => new Response(JSON.stringify(b), { status: 200, headers: { 'Content-Type': 'application/json' } });
  return String(url).endsWith('/productions') ? json(seed.productions) : json(seed.scenes.slice(0, 20));
}));
const audit = async (label: string) => {
  // o `jsdom` não calcula layout nem cor: a regra de contraste fica desligada (medida à parte, nos tokens)
  const r = await axe.run(document.body, { runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'] }, rules: { 'color-contrast': { enabled: false } } });
  log(`axe [${label}] violações: ${r.violations.length}`);
  for (const v of r.violations) log(`   - ${v.id} (${v.impact}) × ${v.nodes.length}: ${v.help}`);
};
const mountApp = async () => {
  stubApi(); document.documentElement.lang = 'en'; document.documentElement.className = 'dark';
  render(<App />);
  await userEvent.click(await screen.findByText('Ir para produção'));
  await screen.findAllByText('A Chegada');
};

describe('baseline de acessibilidade do código inicial', () => {
  it('aplicativo inteiro: quadro, modal e retorno do foco', async () => {
    await mountApp();
    log('lang =', document.documentElement.lang, '| marcos: banner', document.querySelectorAll('header').length, 'nav', document.querySelectorAll('nav').length, 'main', document.querySelectorAll('main').length, '| h1:', document.querySelectorAll('h1').length);
    await audit('quadro');
    const card = screen.getAllByText('A Chegada')[0]!;
    await userEvent.click(card); await screen.findByRole('dialog');
    log('modal: aria-modal =', screen.getByRole('dialog').getAttribute('aria-modal'), '| getByLabelText("Título")?', screen.queryByLabelText('Título') !== null, '| "Status"?', screen.queryByLabelText('Status') !== null);
    await audit('modal aberto');
    await userEvent.keyboard('{Escape}');
    await vi.waitFor(() => expect(screen.queryByRole('dialog')).toBeNull(), { timeout: 3000 });
    const active = document.activeElement as HTMLElement;
    log('foco após fechar com Esc volta ao cartão?', active.contains(card) || card.contains(active));
  });
  it('cartão e teclado', async () => {
    cleanup(); await mountApp();
    const card = screen.getAllByText('A Chegada')[0]!.closest('[role="button"]') as HTMLElement;
    log('cartão: role =', card.getAttribute('role'), '| tabindex =', card.getAttribute('tabindex'), '| aria-roledescription =', card.getAttribute('aria-roledescription'));
    card.focus(); await userEvent.keyboard('{Enter}'); log('Enter abre o modal?', screen.queryByRole('dialog') !== null);
    cleanup(); await mountApp();
    (screen.getAllByText('A Chegada')[0]!.closest('[role="button"]') as HTMLElement).focus(); await userEvent.keyboard(' ');
    log('Espaço abre o modal?', screen.queryByRole('dialog') !== null);
  });
  it('anúncios do arrastar', async () => {
    cleanup(); await mountApp();
    const hidden = Array.from(document.querySelectorAll('div[id^="DndDescribedBy"]')).map((n) => (n.textContent ?? '').replace(/\s+/g, ' ').trim());
    log('região viva existe?', document.querySelector('[aria-live]') !== null, '| instruções:', JSON.stringify(hidden));
  });
  it('React 19: useId e ref como prop', () => {
    cleanup(); let captured = '';
    const Field = () => { const id = useId(); captured = id; return (<div><label htmlFor={id}>Título</label><input id={id} /></div>); };
    render(<Field />);
    log('useId gera', JSON.stringify(captured), '| o rótulo associa o campo?', screen.queryByLabelText('Título') !== null);
    const Box = ({ ref }: { ref?: Ref<HTMLButtonElement> }) => <button ref={ref}>x</button>;
    let el: HTMLButtonElement | null = null; render(<Box ref={(n) => { el = n; }} />);
    log('ref como prop (sem forwardRef) funciona?', el !== null);
  });
});
```

O contraste é calculado convertendo cada token `hsl(…)` para RGB, depois para
luminância relativa (fórmula da WCAG), e dividindo `(L1 + 0,05) / (L2 + 0,05)`.
