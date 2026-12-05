import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { ProductionBoard } from '@/presentation/app/ProductionBoard';
import { appCopy } from '@/presentation/app/appCopy';
import { boardCopy } from '@/presentation/board/boardCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const shortFlow = [
  { id: 1, label: 'Roteirizado', description: '' },
  { id: 2, label: 'Finalizado', description: '' },
  { id: 3, label: 'Arquivado', description: '' },
] as const;

const two = loadProductionsFake(() => ({
  kind: 'completed',
  value: success([
    aProduction({ id: aProductionId('1'), name: 'Renascer' }),
    aProduction({ id: aProductionId('2'), name: 'Pantanal', steps: shortFlow }),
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

  it('enquanto as produções chegam, avisa, e ainda não mostra quadro nenhum', () => {
    renderBoard(
      '1',
      loadProductionsFake(() => ({ kind: 'superseded' })),
    );
    expect(screen.getByRole('status')).toHaveTextContent(productionCopy.loading);
    expect(screen.queryByRole('button', { name: boardCopy.create })).not.toBeInTheDocument();
  });

  it('se as produções falham, mostra a falha, e tentar de novo busca outra vez', async () => {
    const load = loadProductionsFake((call) =>
      call === 1
        ? { kind: 'completed', value: failure(networkFailureError()) }
        : { kind: 'completed', value: success([aProduction()]) },
    );
    renderBoard('1', load);
    await userEvent.click(await screen.findByRole('button', { name: productionCopy.retry }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Renascer' })).toBeVisible();
    expect(load.calls()).toBe(2);
  });

  it('se o servidor não tem a produção, mostra "não encontrada", e não um quadro', async () => {
    renderBoard('9');
    expect(
      await screen.findByRole('heading', { level: 1, name: appCopy.notFoundTitle }),
    ).toBeVisible();
    expect(screen.queryByRole('region', { name: 'Roteirizado' })).not.toBeInTheDocument();
  });

  it('o quadro tem uma coluna por etapa do fluxo da produção, com os nomes dela', async () => {
    renderBoard('2');
    await screen.findByRole('heading', { level: 1, name: 'Pantanal' });
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(['Roteirizado', 'Finalizado', 'Arquivado']);
  });

  it('o quadro pede só as cenas da produção dele, e só das etapas dela', async () => {
    const { loadScenes } = renderBoard('2');
    await screen.findByRole('heading', { level: 1, name: 'Pantanal' });
    expect(
      new Set(loadScenes.queries.map(({ productionId, step }) => `${productionId}:${step}`)),
    ).toEqual(new Set(['2:1', '2:2', '2:3']));
  });

  it('tem o caminho de volta à lista de produções', async () => {
    renderBoard('1');
    expect(await screen.findByRole('link', { name: appCopy.backToProductions })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('um só h1', async () => {
    renderBoard('1');
    await screen.findByRole('heading', { level: 1, name: 'Renascer' });
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderBoard('1');
    await screen.findByRole('heading', { level: 1, name: 'Renascer' });
    await expectNoViolations(container);
  });
});
