/**
 * TESTES DE CARACTERIZAÇÃO (baseline) da página Studio.
 * Documentam D10 (erro de carregamento invisível) e o agrupamento por etapa.
 * Observação: o drag-and-drop (B1, B3, D2) não é exercitável em jsdom
 * (sem layout/pointer geometry). Fica coberto no reducer e em verificação manual/E2E.
 */
import { makeScene } from '@legacy/test/factories';
import { mockApi, renderStudio } from '@legacy/test/studio';
import { screen, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('baseline · Studio', () => {
  it('agrupa as cenas nas 5 colunas por step e mostra a contagem', async () => {
    mockApi([
      makeScene({ id: '1', step: 1, title: 'Cena A' }),
      makeScene({ id: '2', step: 1, title: 'Cena B' }),
      makeScene({ id: '3', step: 3, title: 'Cena C' }),
    ]);
    await renderStudio();

    await waitFor(() => expect(screen.getByText('Cena A')).toBeInTheDocument());
    expect(screen.getByText('Cena C')).toBeInTheDocument();
    for (const label of [
      'Roteirizado',
      'Em pré-produção',
      'Em gravação',
      'Em pós-produção',
      'Finalizado',
    ]) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
    expect(screen.getByText('2')).toBeInTheDocument();
  });

  it('D10: se /scenes falhar, nenhuma mensagem de erro é exibida', async () => {
    mockApi('error');
    await renderStudio();

    await screen.findByText('Roteirizado');
    await new Promise((r) => setTimeout(r, 50));
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/erro|falha|failed/i)).not.toBeInTheDocument();
  });

  it('D7: cenas sem productionId aparecem em qualquer produção', async () => {
    mockApi([makeScene({ id: '1', title: 'Sem produção' })]);
    await renderStudio();
    expect(await screen.findByText('Sem produção')).toBeInTheDocument();
  });
});
