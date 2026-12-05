import { act, renderHook, waitFor } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { columnOf } from '@/domain/board/columnOf';
import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { type Result } from '@/domain/result/Result';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { type Scene } from '@/domain/scene/Scene';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { useBoard } from '@/presentation/board/useBoard';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';

import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { moveSceneFake } from '@tests/fakes/moveSceneFake';
import { deferred } from '@tests/support/async/deferred';
import { aPosition } from '@tests/support/factories/aPosition';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { aSceneId } from '@tests/support/factories/aSceneId';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aSteps } from '@tests/support/factories/aSteps';
import { aTotalCount } from '@tests/support/factories/aTotalCount';
import { aUseCases } from '@tests/support/factories/aUseCases';

/** Uma lista só, como a da produção que a tela guarda: uma nova a cada render refaria o pedido. */
const steps = aSteps();

const setup = (loadScenes = loadScenesFake()) => ({
  loadScenes,
  ...renderHook(() => useBoard(aProductionId('1'), steps), {
    wrapper: ({ children }) => (
      <UseCasesProvider useCases={aUseCases({ loadScenes })}>{children}</UseCasesProvider>
    ),
  }),
});

const setupWithMove = (
  loadScenes: ReturnType<typeof loadScenesFake>,
  moveScene: ReturnType<typeof moveSceneFake>,
) =>
  renderHook(() => useBoard(aProductionId('1'), steps), {
    wrapper: ({ children }) => (
      <UseCasesProvider useCases={aUseCases({ loadScenes, moveScene })}>
        {children}
      </UseCasesProvider>
    ),
  });

const sceneA = aScene({ id: aSceneId('a'), step: 1 });
const loadsSceneA = () =>
  loadScenesFake(({ step }) => ({
    kind: 'completed',
    value: success(
      step === 1 ? aScenePage({ scenes: [sceneA], total: aTotalCount(1) }) : aScenePage(),
    ),
  }));

const idsIn = (columns: { readonly scenes: readonly { readonly id: string }[] }[]) =>
  columns.map(({ scenes }) => scenes.map(({ id }) => id));

describe('presentation · board · useBoard · drop', () => {
  it('soltar sobre a etapa seguinte mostra a cena lá na hora, marcada como pendente', async () => {
    const reply = deferred<Result<Scene, MoveSceneError>>();
    const { result } = setupWithMove(
      loadsSceneA(),
      moveSceneFake(() => reply.promise),
    );
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.drop('a', 'column-2'));
    expect(idsIn([...result.current.columns])).toEqual([[], ['a'], [], [], []]);
    expect(result.current.columns[1]?.pendingSceneIds).toEqual(['a']);
  });

  it('quando o servidor confirma, o pendente some e a cena fica onde ele a pôs', async () => {
    const confirmed = aScene({ id: aSceneId('a'), step: 2, position: aPosition(4096) });
    const moveScene = moveSceneFake(() => Promise.resolve(success(confirmed)));
    const { result } = setupWithMove(loadsSceneA(), moveScene);
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.drop('a', 'column-2'));
    await waitFor(() => expect(result.current.columns[1]?.pendingSceneIds).toEqual([]));
    expect(result.current.columns[1]?.scenes.map(({ position }) => position)).toEqual([4096]);
  });

  it('quando a gravação falha, a cena volta, o aviso aparece e as colunas recarregam', async () => {
    const error = networkFailureError();
    const loadScenes = loadsSceneA();
    const { result } = setupWithMove(
      loadScenes,
      moveSceneFake(() => Promise.resolve(failure(error))),
    );
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.drop('a', 'column-2'));
    await waitFor(() => expect(result.current.notice).toEqual([error.message]));
    expect(idsIn([...result.current.columns])).toEqual([['a'], [], [], [], []]);
    await waitFor(() => expect(loadScenes.queries).toHaveLength(7));
    expect(loadScenes.queries.slice(5).map(({ step }) => step)).toEqual([1, 2]);
  });

  it('um movimento que a regra recusa não muda nada nem chama o caso de uso', async () => {
    const moveScene = moveSceneFake();
    const { result } = setupWithMove(loadsSceneA(), moveScene);
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.drop('a', 'column-3'));
    expect(moveScene.commands).toEqual([]);
    expect(idsIn([...result.current.columns])).toEqual([['a'], [], [], [], []]);
  });
});

describe('presentation · board · useBoard · sceneSaved', () => {
  it('a cena confirmada entra na coluna da etapa dela, e o quadro dela a mostra', async () => {
    const { result } = setupWithMove(loadsSceneA(), moveSceneFake());
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.sceneSaved(aScene({ id: aSceneId('b'), step: 1 })));
    expect(idsIn([...result.current.columns])).toEqual([['a', 'b'], [], [], [], []]);
    expect(columnOf(result.current.board, 1).scenes.map(({ id }) => id)).toEqual(['a', 'b']);
  });

  it('entrega o quadro com os movimentos pendentes, de onde saem os alvos', async () => {
    const reply = deferred<Result<Scene, MoveSceneError>>();
    const { result } = setupWithMove(
      loadsSceneA(),
      moveSceneFake(() => reply.promise),
    );
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
    act(() => result.current.drop('a', 'column-2'));
    expect(columnOf(result.current.board, 2).scenes.map(({ id }) => id)).toEqual(['a']);
  });

  it('mantém a identidade de sceneSaved entre renders', async () => {
    const { result, rerender } = setupWithMove(loadsSceneA(), moveSceneFake());
    const before = result.current.sceneSaved;
    rerender();
    expect(result.current.sceneSaved).toBe(before);
    await waitFor(() => expect(result.current.columns[0]?.scenes).toHaveLength(1));
  });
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
