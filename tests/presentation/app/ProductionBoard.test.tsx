import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { success } from '@/domain/result/success';
import { ProductionBoard } from '@/presentation/app/ProductionBoard';
import { appCopy } from '@/presentation/app/appCopy';
import { boardCopy } from '@/presentation/board/boardCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const two = loadProductionsFake(() => ({
  kind: 'completed',
  value: success([
    aProduction({ id: aProductionId('1'), name: 'Renascer' }),
    aProduction({ id: aProductionId('2'), name: 'Pantanal' }),
  ]),
}));

const renderBoard = (id: string, loadProductions = two) => {
  const loadScenes = loadScenesFake();
  const { container } = render(
    <UseCasesProvider useCases={aUseCases({ loadProductions, loadScenes })}>
      <MemoryRouter>
        <ProductionBoard productionId={aProductionId(id)} />
      </MemoryRouter>
    </UseCasesProvider>,
  );
  return { loadScenes, container };
};

describe('presentation · app · ProductionBoard', () => {
  it('o título é o nome da produção do quadro, e não o da primeira da lista', async () => {
    renderBoard('2');
    expect(await screen.findByRole('heading', { level: 1, name: 'Pantanal' })).toBeVisible();
  });

  it('enquanto as produções chegam, o título é o da página, e o quadro já aparece', () => {
    renderBoard(
      '1',
      loadProductionsFake(() => ({ kind: 'superseded' })),
    );
    expect(screen.getByRole('heading', { level: 1, name: layoutCopy.studio })).toBeVisible();
    expect(screen.getByRole('button', { name: boardCopy.create })).toBeVisible();
  });

  it('se a produção não está na lista, o título continua o da página', async () => {
    renderBoard('9');
    await screen.findByRole('region', { name: 'Roteirizado' });
    expect(screen.getByRole('heading', { level: 1, name: layoutCopy.studio })).toBeVisible();
  });

  it('o quadro pede só as cenas da produção dele', () => {
    const { loadScenes } = renderBoard('2');
    expect(new Set(loadScenes.queries.map(({ productionId }) => productionId))).toEqual(
      new Set(['2']),
    );
  });

  it('tem o caminho de volta à lista de produções', () => {
    renderBoard('1');
    expect(screen.getByRole('link', { name: appCopy.backToProductions })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('um só h1', () => {
    renderBoard('1');
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderBoard('1');
    await screen.findByRole('heading', { level: 1, name: 'Renascer' });
    await expectNoViolations(container);
  });
});
