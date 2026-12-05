import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { ProductionCard } from '@/presentation/production/ProductionCard';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { aUseCases } from '@tests/support/factories/aUseCases';

const production = aProduction({ id: aProductionId('3'), name: 'Pantanal' });

const renderCard = (loadSceneTotal = loadSceneTotalFake()) =>
  render(
    <UseCasesProvider useCases={aUseCases({ loadSceneTotal })}>
      <MemoryRouter>
        <ProductionCard production={production} />
      </MemoryRouter>
    </UseCasesProvider>,
  );

const totalOf = (total: number) =>
  loadSceneTotalFake(() => ({ kind: 'completed', value: success(aTotalCount(total)) }));

describe('presentation · production · ProductionCard', () => {
  it('o nome é um título de nível 2, e é o link para o quadro da produção', () => {
    renderCard();
    const heading = screen.getByRole('heading', { level: 2, name: 'Pantanal' });
    expect(heading).toContainElement(screen.getByRole('link', { name: 'Pantanal' }));
    expect(screen.getByRole('link', { name: 'Pantanal' })).toHaveAttribute('href', '/producoes/3');
  });

  it('mostra a descrição da produção', () => {
    renderCard();
    expect(screen.getByText(production.description)).toBeVisible();
  });

  it('enquanto conta, diz que está contando', () => {
    renderCard(loadSceneTotalFake(() => ({ kind: 'superseded' })));
    expect(screen.getByText(productionCopy.countingScenes)).toBeVisible();
  });

  it('mostra o total de cenas, no plural', async () => {
    renderCard(totalOf(100));
    expect(await screen.findByText('100 cenas')).toBeVisible();
  });

  it('mostra o total de uma cena, no singular', async () => {
    renderCard(totalOf(1));
    expect(await screen.findByText('1 cena')).toBeVisible();
  });

  it('pede o total da produção do cartão', async () => {
    const load = totalOf(2);
    renderCard(load);
    await screen.findByText('2 cenas');
    expect(load.requested).toContain('3');
  });

  it('se não conseguiu contar, o cartão continua à mostra e diz que o total falta', async () => {
    renderCard(
      loadSceneTotalFake(() => ({ kind: 'completed', value: failure(networkFailureError()) })),
    );
    expect(await screen.findByText(productionCopy.totalUnavailable)).toBeVisible();
    expect(screen.getByRole('link', { name: 'Pantanal' })).toBeVisible();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderCard(totalOf(3));
    await screen.findByText('3 cenas');
    await expectNoViolations(container);
  });
});
