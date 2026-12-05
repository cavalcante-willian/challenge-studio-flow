import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { AppRoot } from '@/composition/AppRoot';
import { layoutCopy } from '@/presentation/layout/layoutCopy';
import { productionCopy } from '@/presentation/production/productionCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadSceneTotalFake } from '@tests/fakes/loadSceneTotalFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aUseCases } from '@tests/support/factories/aUseCases';

const openAt = (path: string) => window.history.pushState({}, '', path);

afterEach(() => openAt('/'));

describe('composition · AppRoot', () => {
  it('liga os casos de uso à lista: pede as produções e o total de cenas de cada uma', async () => {
    const loadProductions = loadProductionsFake();
    const loadSceneTotal = loadSceneTotalFake();
    render(
      <AppRoot useCases={aUseCases({ loadProductions, loadSceneTotal })} log={logRecorderFake()} />,
    );
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(await screen.findByRole('heading', { level: 2, name: 'Renascer' })).toBeVisible();
    expect(screen.getByRole('heading', { level: 1, name: productionCopy.title })).toBeVisible();
    expect(loadSceneTotal.requested).toEqual(['1']);
  });

  it('liga os casos de uso ao quadro: em `/producoes/1` pede as cenas da produção', async () => {
    openAt('/producoes/1');
    const loadProductions = loadProductionsFake();
    const loadScenes = loadScenesFake();
    render(
      <AppRoot useCases={aUseCases({ loadProductions, loadScenes })} log={logRecorderFake()} />,
    );
    expect(await screen.findByRole('heading', { level: 1, name: 'Renascer' })).toBeVisible();
    expect(loadScenes.queries.map(({ productionId }) => productionId)).toContain('1');
  });
});
