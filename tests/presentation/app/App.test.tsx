import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { App } from '@/presentation/app/App';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aUseCases } from '@tests/support/factories/aUseCases';

describe('presentation · app · App', () => {
  it('monta o roteador do navegador e mostra a moldura na raiz', () => {
    render(
      <UseCasesProvider
        useCases={aUseCases({
          loadProductions: loadProductionsFake(),
          loadScenes: loadScenesFake(),
        })}
      >
        <App />
      </UseCasesProvider>,
    );
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
  });
});
