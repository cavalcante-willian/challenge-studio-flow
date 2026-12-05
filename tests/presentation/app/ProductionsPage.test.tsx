import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { ProductionsPage } from '@/presentation/app/ProductionsPage';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const renderPage = (loadProductions = loadProductionsFake()) =>
  render(
    <UseCasesProvider
      useCases={aUseCases({ loadProductions, loadSceneTotal: loadSceneTotalFake() })}
    >
      <MemoryRouter>
        <ProductionsPage />
      </MemoryRouter>
    </UseCasesProvider>,
  );

describe('presentation · app · ProductionsPage', () => {
  it('tem o título da lista como o único h1', async () => {
    renderPage();
    await screen.findByRole('heading', { level: 2, name: 'Renascer' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: productionCopy.title })).toBeVisible();
  });

  it('mostra um cartão para cada produção que chegou', async () => {
    renderPage(
      loadProductionsFake(() => ({
        kind: 'completed',
        value: success([
          aProduction({ id: aProductionId('1'), name: 'Renascer' }),
          aProduction({ id: aProductionId('2'), name: 'Pantanal' }),
        ]),
      })),
    );
    expect(await screen.findByRole('link', { name: 'Renascer' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Pantanal' })).toBeVisible();
  });

  it('se a busca falha, avisa, e tentar de novo busca outra vez', async () => {
    const load = loadProductionsFake((call) =>
      call === 1
        ? { kind: 'completed', value: failure(networkFailureError()) }
        : { kind: 'completed', value: success([aProduction()]) },
    );
    renderPage(load);
    await userEvent.click(await screen.findByRole('button', { name: productionCopy.retry }));
    expect(await screen.findByRole('link', { name: 'Renascer' })).toBeVisible();
    expect(load.calls()).toBe(2);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderPage();
    await screen.findByRole('link', { name: 'Renascer' });
    await expectNoViolations(container);
  });
});
