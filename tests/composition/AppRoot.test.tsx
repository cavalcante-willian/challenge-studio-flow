import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { AppRoot } from '@/composition/AppRoot';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { loadProductionsFake } from '@tests/fakes/loadProductionsFake';
import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { logRecorderFake } from '@tests/fakes/logRecorderFake';
import { aUseCases } from '@tests/support/factories/aUseCases';

describe('composition · AppRoot', () => {
  it('liga os casos de uso à interface: o quadro pede as produções e as cenas', async () => {
    const loadProductions = loadProductionsFake();
    const loadScenes = loadScenesFake();
    render(
      <AppRoot useCases={aUseCases({ loadProductions, loadScenes })} log={logRecorderFake()} />,
    );
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
    expect(await screen.findByRole('heading', { level: 1, name: 'Renascer' })).toBeVisible();
    expect(loadScenes.queries).not.toHaveLength(0);
  });
});
