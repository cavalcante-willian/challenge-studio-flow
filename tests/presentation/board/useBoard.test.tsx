import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { useBoard } from '@/presentation/board/useBoard';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';

import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { aUseCases } from '@tests/support/factories/aUseCases';

const setup = (loadScenes = loadScenesFake()) => ({
  loadScenes,
  ...renderHook(() => useBoard(), {
    wrapper: ({ children }) => (
      <UseCasesProvider useCases={aUseCases({ loadScenes })}>{children}</UseCasesProvider>
    ),
  }),
});

describe('presentation · board · useBoard', () => {
  it('ao montar, pede a primeira página das cinco etapas, uma consulta para cada', async () => {
    const { loadScenes } = setup();
    await waitFor(() => expect(loadScenes.queries).toHaveLength(5));
    expect(loadScenes.queries.map(({ step, page }) => [step, page])).toEqual([
      [1, 1],
      [2, 1],
      [3, 1],
      [4, 1],
      [5, 1],
    ]);
  });

  it('entrega uma coluna por etapa, e todas começam esperando', () => {
    const { result } = setup(loadScenesFake(() => ({ kind: 'superseded' })));
    expect(result.current.columns.map(({ step, load }) => [step, load.kind])).toEqual([
      [1, 'loading'],
      [2, 'loading'],
      [3, 'loading'],
      [4, 'loading'],
      [5, 'loading'],
    ]);
  });

  it('com a resposta, cada coluna fica pronta com as cenas e o total da sua etapa', async () => {
    const scene = aScene({ id: aSceneId('a'), step: 2 });
    const { result } = setup(
      loadScenesFake(({ step }) => ({
        kind: 'completed',
        value: success(
          step === 2 ? aScenePage({ scenes: [scene], total: aTotalCount(1) }) : aScenePage(),
        ),
      })),
    );
    await waitFor(() =>
      expect(result.current.columns.every(({ load }) => load.kind === 'ready')).toBe(true),
    );
    expect(result.current.columns.map(({ scenes }) => scenes.length)).toEqual([0, 1, 0, 0, 0]);
  });

  it('a falha de uma coluna não atrapalha as outras', async () => {
    const { result } = setup(
      loadScenesFake(({ step }) => ({
        kind: 'completed',
        value: step === 3 ? failure(networkFailureError()) : success(aScenePage()),
      })),
    );
    await waitFor(() =>
      expect(result.current.columns.map(({ load }) => load.kind)).toEqual([
        'ready',
        'ready',
        'failure',
        'ready',
        'ready',
      ]),
    );
  });

  it('reload pede de novo a primeira página só daquela coluna', async () => {
    const { result, loadScenes } = setup();
    await waitFor(() => expect(loadScenes.queries).toHaveLength(5));
    act(() => result.current.reload(4));
    await waitFor(() => expect(loadScenes.queries).toHaveLength(6));
    expect(loadScenes.queries[5]).toMatchObject({ step: 4, page: 1 });
  });

  it('loadMore pede a página dada daquela coluna, e as cenas se juntam às que havia', async () => {
    const pages: Record<string, ScenePage> = {
      '1-1': aScenePage({
        scenes: [aScene({ id: aSceneId('a'), step: 1 })],
        total: aTotalCount(21),
      }),
      '1-2': aScenePage({
        scenes: [aScene({ id: aSceneId('b'), step: 1 })],
        total: aTotalCount(21),
      }),
    };
    const { result, loadScenes } = setup(
      loadScenesFake(({ step, page }) => ({
        kind: 'completed',
        value: success(pages[`${step}-${page}`] ?? aScenePage()),
      })),
    );
    await waitFor(() => expect(result.current.columns[0]?.load.kind).toBe('ready'));
    act(() => result.current.loadMore(1, 2));
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(2));
    expect(loadScenes.queries.slice(-1)).toMatchObject([{ step: 1, page: 2 }]);
  });

  it('mantém a identidade dos pedidos entre renders, para as peças não repetirem', async () => {
    const { result, rerender } = setup();
    const before = [result.current.reload, result.current.loadMore];
    rerender();
    expect([result.current.reload, result.current.loadMore]).toEqual(before);
    await waitFor(() =>
      expect(result.current.columns.every(({ load }) => load.kind === 'ready')).toBe(true),
    );
  });
});
