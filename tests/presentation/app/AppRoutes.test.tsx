import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppRoutes } from '@/presentation/app/AppRoutes';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aUseCases } from '@tests/support/factories/aUseCases';

describe('presentation · app · AppRoutes', () => {
  it('na raiz, mostra a moldura com a página do estúdio dentro', () => {
    render(
      <UseCasesProvider
        useCases={aUseCases({
          loadProductions: loadProductionsFake(),
          loadScenes: loadScenesFake(),
        })}
      >
        <MemoryRouter initialEntries={['/']}>
          <AppRoutes />
        </MemoryRouter>
      </UseCasesProvider>,
    );
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(screen.getByRole('main')).toContainElement(screen.getByRole('heading', { level: 1 }));
  });
});
