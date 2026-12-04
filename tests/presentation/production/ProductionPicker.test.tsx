import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ProductionPicker } from '@/presentation/production/ProductionPicker';
import { type ProductionsView } from '@/presentation/production/ProductionsView';
import { productionCopy } from '@/presentation/production/productionCopy';

import { aProduction } from '@tests/support/factories/aProduction';

const renderPicker = (view: ProductionsView) =>
  render(<ProductionPicker view={view} value='1' onChange={vi.fn()} onRetry={vi.fn()} />);

describe('presentation · production · ProductionPicker', () => {
  it('carregando, mostra o aviso', () => {
    renderPicker({ kind: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent(productionCopy.loading);
  });

  it('com a falha, mostra o alerta e o botão de tentar de novo', () => {
    renderPicker({ kind: 'failure', message: 'Sem rede.' });
    expect(screen.getByRole('alert')).toHaveTextContent('Sem rede.');
    expect(screen.getByRole('button', { name: productionCopy.retry })).toBeInTheDocument();
  });

  it('com as produções, mostra a lista de escolha', () => {
    renderPicker({ kind: 'ready', productions: [aProduction()] });
    expect(screen.getByRole('combobox', { name: productionCopy.label })).toBeInTheDocument();
  });
});
