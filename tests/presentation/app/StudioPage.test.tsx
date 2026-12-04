import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { StudioPage } from '@/presentation/app/StudioPage';
import { boardCopy } from '@/presentation/board/boardCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { layoutCopy } from '@/presentation/layout/layoutCopy';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const renderPage = (loadProductions = loadProductionsFake()) =>
  render(
    <UseCasesProvider useCases={aUseCases({ loadProductions, loadScenes: loadScenesFake() })}>
      <StudioPage />
    </UseCasesProvider>,
  );

const two = loadProductionsFake(() => ({
  kind: 'completed',
  value: success([
    aProduction({ id: aProductionId('1'), name: 'Renascer' }),
    aProduction({ id: aProductionId('2'), name: 'Pantanal' }),
  ]),
}));

describe('presentation · app · StudioPage', () => {
  it('enquanto as produções chegam, o título é o da página, e o quadro já aparece', () => {
    renderPage(loadProductionsFake(() => ({ kind: 'superseded' })));
    expect(screen.getByRole('heading', { level: 1, name: layoutCopy.studio })).toBeVisible();
    expect(screen.getByRole('button', { name: boardCopy.create })).toBeVisible();
  });

  it('com as produções, o título é o nome da primeira', async () => {
    renderPage(two);
    expect(await screen.findByRole('heading', { level: 1, name: 'Renascer' })).toBeVisible();
  });

  it('escolher outra produção troca o título', async () => {
    renderPage(two);
    await userEvent.selectOptions(
      await screen.findByRole('combobox', { name: productionCopy.label }),
      'Pantanal',
    );
    expect(screen.getByRole('heading', { level: 1, name: 'Pantanal' })).toBeVisible();
  });

  it('se as produções falham, avisa e deixa o quadro à mostra', async () => {
    renderPage(
      loadProductionsFake(() => ({
        kind: 'completed',
        value: failure(networkFailureError()),
      })),
    );
    expect(await screen.findByRole('button', { name: productionCopy.retry })).toBeVisible();
    expect(screen.getByRole('button', { name: boardCopy.create })).toBeVisible();
  });

  it('a página tem um único h1 e nenhuma violação de acessibilidade', async () => {
    const { container } = renderPage(two);
    await screen.findByRole('heading', { level: 1, name: 'Renascer' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    await expectNoViolations(container);
  });
});
