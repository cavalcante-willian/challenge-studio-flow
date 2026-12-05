import { describe, expect, it } from 'vitest';

import { networkFailureError } from '@/domain/errors/integration/networkFailureError';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';
import { loadColumnPage } from '@/presentation/board/loadColumnPage';
import { type BoardAction } from '@/presentation/board/state/BoardAction';
import { type PageActions } from '@/presentation/board/state/PageActions';
import { firstPageActions } from '@/presentation/board/state/firstPageActions';
import { nextPageActions } from '@/presentation/board/state/nextPageActions';

import { loadScenesFake } from '@tests/fakes/loadScenesFake';
import { aProductionId } from '@tests/support/factories/aProductionId';
import { aScene } from '@tests/support/factories/aScene';
import { aScenePage } from '@tests/support/factories/aScenePage';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const run = async (
  loadScenes: ReturnType<typeof loadScenesFake>,
  page: number,
  actions: PageActions,
) => {
  const dispatched: BoardAction[] = [];
  await loadColumnPage(
    loadScenes,
    aProductionId('9'),
    (action) => dispatched.push(action),
    actions,
    3,
    page,
  );
  return dispatched;
};

const runFirstPage = (loadScenes: ReturnType<typeof loadScenesFake>) =>
  run(loadScenes, 1, firstPageActions);

describe('presentation · board · loadColumnPage', () => {
  it('conta que pediu, e depois que a página chegou, com as cenas e o total', async () => {
    const scene = aScene({ step: 3 });
    const page = aScenePage({ scenes: [scene], total: aTotalCount(7) });
    const dispatched = await runFirstPage(
      loadScenesFake(() => ({ kind: 'completed', value: success(page) })),
    );
    expect(dispatched).toEqual([
      { kind: 'firstPageRequested', step: 3 },
      { kind: 'firstPageLoaded', step: 3, scenes: [scene], total: 7 },
    ]);
  });

  it('conta a falha com a mensagem do erro, que está em português', async () => {
    const error = networkFailureError();
    const dispatched = await runFirstPage(
      loadScenesFake(() => ({ kind: 'completed', value: failure(error) })),
    );
    expect(dispatched).toEqual([
      { kind: 'firstPageRequested', step: 3 },
      { kind: 'firstPageFailed', step: 3, message: error.message },
    ]);
  });

  it('um pedido superado não conta mais nada: o mais novo é que fala pela coluna', async () => {
    const dispatched = await runFirstPage(loadScenesFake(() => ({ kind: 'superseded' })));
    expect(dispatched).toEqual([{ kind: 'firstPageRequested', step: 3 }]);
  });

  it('pede ao caso de uso a etapa e a página, com o tamanho de página do projeto', async () => {
    const loadScenes = loadScenesFake();
    await run(loadScenes, 2, firstPageActions);
    expect(loadScenes.queries).toEqual([{ productionId: '9', step: 3, page: 2, size: 20 }]);
  });

  it('usa as ações que recebeu: as da página seguinte contam como página seguinte', async () => {
    const dispatched = await run(loadScenesFake(), 2, nextPageActions);
    expect(dispatched.map(({ kind }) => kind)).toEqual(['nextPageRequested', 'nextPageLoaded']);
  });

  it('uma página que não existe conta a falha sem chamar o caso de uso', async () => {
    const loadScenes = loadScenesFake();
    const dispatched = await run(loadScenes, 0, firstPageActions);
    expect(dispatched.map(({ kind }) => kind)).toEqual(['firstPageRequested', 'firstPageFailed']);
    expect(loadScenes.queries).toEqual([]);
  });
});
