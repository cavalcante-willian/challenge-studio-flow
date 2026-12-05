import { MemoryRouter, Route, Routes } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { success } from '@/domain/result/success';
import { ProductionPage } from '@/presentation/app/ProductionPage';
import { appCopy } from '@/presentation/app/appCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aUseCases } from '@tests/support/factories/aUseCases';

const renderRoutes = (path: string, routePath: string, loadProductions = loadProductionsFake()) => {
  const loadScenes = loadScenesFake();
  render(
    <UseCasesProvider useCases={aUseCases({ loadProductions, loadScenes })}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path={routePath} element={<ProductionPage />} />
        </Routes>
      </MemoryRouter>
    </UseCasesProvider>,
  );
  return loadScenes;
};

/** Abre o endereço numa rota que tem o parâmetro `productionId`, como a da aplicação. */
const renderAt = (path: string) => renderRoutes(path, '/producoes/:productionId');

/** Abre o endereço numa rota sem parâmetro nenhum. */
const renderOutsideRoute = (path: string) => renderRoutes(path, '*');

describe('presentation · app · ProductionPage', () => {
  it('com um identificador válido, mostra o quadro da produção', async () => {
    const loadScenes = renderAt('/producoes/1');
    expect(await screen.findByRole('heading', { level: 1, name: 'Renascer' })).toBeVisible();
    expect(loadScenes.queries.map(({ productionId }) => productionId)).toContain('1');
  });

  it('o identificador é lido do endereço já decodificado', async () => {
    const loadScenes = renderRoutes(
      '/producoes/a%20b',
      '/producoes/:productionId',
      loadProductionsFake(() => ({
        kind: 'completed',
        value: success([aProduction({ id: aProductionId('a b') })]),
      })),
    );
    await screen.findByRole('heading', { level: 1 });
    expect(loadScenes.queries.map(({ productionId }) => productionId)).toContain('a b');
  });

  it('com um identificador que o domínio recusa, mostra a página de "não encontrada"', () => {
    const loadScenes = renderAt('/producoes/%20');
    expect(screen.getByRole('heading', { level: 1, name: appCopy.notFoundTitle })).toBeVisible();
    expect(loadScenes.queries).toEqual([]);
  });

  it('sem o parâmetro no endereço, também mostra a página de "não encontrada"', () => {
    renderOutsideRoute('/qualquer');
    expect(screen.getByRole('heading', { level: 1, name: appCopy.notFoundTitle })).toBeVisible();
  });
});
