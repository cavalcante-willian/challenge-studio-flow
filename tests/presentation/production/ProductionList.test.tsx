import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { ProductionList } from '@/presentation/production/ProductionList';
import { type ProductionsView } from '@/presentation/production/ProductionsView';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const renderList = (view: ProductionsView, onRetry = vi.fn()) =>
  render(
    <UseCasesProvider useCases={aUseCases({ loadSceneTotal: loadSceneTotalFake() })}>
      <MemoryRouter>
        <ProductionList view={view} onRetry={onRetry} />
      </MemoryRouter>
    </UseCasesProvider>,
  );

const two: ProductionsView = {
  kind: 'ready',
  productions: [
    aProduction({ id: aProductionId('1'), name: 'Renascer' }),
    aProduction({ id: aProductionId('2'), name: 'Pantanal' }),
  ],
};

describe('presentation · production · ProductionList', () => {
  it('enquanto as produções chegam, avisa que estão chegando', () => {
    renderList({ kind: 'loading' });
    expect(screen.getByRole('status')).toHaveTextContent(productionCopy.loading);
  });

  it('se não deu para buscá-las, mostra o alerta, com a saída de tentar de novo', async () => {
    const onRetry = vi.fn();
    renderList({ kind: 'failure', message: 'Sem rede.' }, onRetry);
    expect(screen.getByRole('alert')).toHaveTextContent('Sem rede.');
    await userEvent.click(screen.getByRole('button', { name: productionCopy.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('com produções, mostra um item de lista com um cartão para cada uma, na ordem', () => {
    renderList(two);
    expect(screen.getAllByRole('listitem').map((item) => item.textContent)).toEqual([
      expect.stringContaining('Renascer'),
      expect.stringContaining('Pantanal'),
    ]);
  });

  it('com produções, não mostra o aviso de lista vazia', () => {
    renderList(two);
    expect(screen.queryByText(productionCopy.empty)).not.toBeInTheDocument();
  });

  it('sem nenhuma produção, diz que não há nenhuma, e não deixa a tela em branco', () => {
    renderList({ kind: 'ready', productions: [] });
    expect(screen.getByText(productionCopy.empty)).toBeVisible();
    expect(screen.queryAllByRole('listitem')).toEqual([]);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderList(two);
    await expectNoViolations(container);
  });
});
