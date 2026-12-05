import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppRoutes } from '@/presentation/app/AppRoutes';
import { appCopy } from '@/presentation/app/appCopy';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { layoutCopy } from '@/presentation/layout/layoutCopy';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aUseCases } from '@tests/support/factories/aUseCases';

const renderAt = (path: string) =>
  render(
    <UseCasesProvider
      useCases={aUseCases({
        loadProductions: loadProductionsFake(),
        loadSceneTotal: loadSceneTotalFake(),
        loadScenes: loadScenesFake(),
      })}
    >
      <MemoryRouter initialEntries={[path]}>
        <AppRoutes />
      </MemoryRouter>
    </UseCasesProvider>,
  );

describe('presentation · app · AppRoutes', () => {
  it('na raiz, mostra a moldura com a lista de produções dentro', () => {
    renderAt('/');
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: productionCopy.title }),
    );
  });

  it('em `/producoes/:id`, mostra a moldura com o quadro da produção dentro', async () => {
    renderAt('/producoes/1');
    expect(screen.getByRole('main')).toContainElement(
      await screen.findByRole('heading', { level: 1, name: 'Renascer' }),
    );
    expect(screen.getByRole('region', { name: 'Roteirizado' })).toBeVisible();
  });

  it('em um endereço que não existe, mostra a página de "não encontrada" dentro da moldura', () => {
    renderAt('/nao-existe');
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: appCopy.notFoundTitle }),
    );
  });
});
