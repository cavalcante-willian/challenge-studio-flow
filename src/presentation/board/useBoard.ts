import { useCallback, useEffect, useReducer, useState } from 'react';

import { displayedBoard } from '@/domain/board/state/displayedBoard';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type Steps } from '@/domain/step/Steps';
import { type UseBoardResult } from '@/presentation/board/UseBoardResult';
import { columnsOf } from '@/presentation/board/columnsOf';
import { counterIdSource } from '@/presentation/board/counterIdSource';
import { dropScene } from '@/presentation/board/dropScene';
import { loadColumnPage } from '@/presentation/board/loadColumnPage';
import { boardReducer } from '@/presentation/board/state/boardReducer';
import { firstPageActions } from '@/presentation/board/state/firstPageActions';
import { initialBoardViewStateOf } from '@/presentation/board/state/initialBoardViewStateOf';
import { nextPageActions } from '@/presentation/board/state/nextPageActions';
import { useUseCases } from '@/presentation/context/useUseCases';

/**
 * Liga os casos de uso ao estado da tela do quadro. Ao montar, pede a primeira página de cada
 * coluna, e as cinco saem juntas: a falha de uma não atrapalha as outras. O pedido que repete outro
 * da mesma coluna, como o ensaio do `StrictMode`, é superado pelo caso de uso, e não muda o estado.
 * Soltar uma cena é `drop`: o movimento aparece na hora, pendente, e some se a gravação falhar.
 *
 * @param productionId - a produção do quadro: só as cenas dela são pedidas
 * @param steps - as etapas da produção, na ordem do fluxo: uma coluna para cada uma
 * @returns as colunas, o aviso da última falha e os pedidos que a pessoa pode fazer
 */
export const useBoard = (productionId: ProductionId, steps: Steps): UseBoardResult => {
  const { loadScenes, moveScene } = useUseCases();
  const [state, dispatch] = useReducer(boardReducer, steps, initialBoardViewStateOf);
  const [ids] = useState(() => counterIdSource('move'));

  const reload = useCallback(
    (step: StepId): void => {
      void loadColumnPage(loadScenes, productionId, dispatch, firstPageActions, step, 1);
    },
    [loadScenes, productionId],
  );
  const loadMore = useCallback(
    (step: StepId, page: number): void => {
      void loadColumnPage(loadScenes, productionId, dispatch, nextPageActions, step, page);
    },
    [loadScenes, productionId],
  );
  const drop = useCallback(
    (activeId: string, overId: string): void => {
      const deps = { moveScene, steps, ids, dispatch, reload };
      void dropScene(deps, displayedBoard(state.board), activeId, overId);
    },
    [moveScene, steps, ids, reload, state.board],
  );

  const sceneSaved = useCallback(
    (scene: Scene): void => dispatch({ kind: 'sceneSaved', scene }),
    [],
  );

  useEffect(() => {
    for (const { id } of steps) reload(id);
  }, [reload, steps]);

  return {
    columns: columnsOf(state, steps),
    board: displayedBoard(state.board),
    notice: state.notice,
    reload,
    loadMore,
    drop,
    sceneSaved,
  };
};
