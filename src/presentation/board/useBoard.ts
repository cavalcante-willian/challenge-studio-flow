import { useCallback, useEffect, useReducer } from 'react';

import { type StepId } from '@/domain/step/StepId';
import { allStepIds } from '@/domain/step/allStepIds';
import { type UseBoardResult } from '@/presentation/board/UseBoardResult';
import { columnsOf } from '@/presentation/board/columnsOf';
import { loadColumnPage } from '@/presentation/board/loadColumnPage';
import { boardReducer } from '@/presentation/board/state/boardReducer';
import { firstPageActions } from '@/presentation/board/state/firstPageActions';
import { initialBoardViewState } from '@/presentation/board/state/initialBoardViewState';
import { nextPageActions } from '@/presentation/board/state/nextPageActions';
import { useUseCases } from '@/presentation/context/useUseCases';

/**
 * Liga o carregamento das cenas ao estado da tela do quadro. Ao montar, pede a primeira página de
 * cada coluna, e as cinco saem juntas: a falha de uma não atrapalha as outras. O pedido que
 * repete outro da mesma coluna, como o ensaio do `StrictMode`, é superado pelo caso de uso, e
 * não muda o estado.
 *
 * @returns as colunas, e os pedidos de recarregar e de carregar mais
 */
export const useBoard = (): UseBoardResult => {
  const { loadScenes } = useUseCases();
  const [state, dispatch] = useReducer(boardReducer, initialBoardViewState);

  const reload = useCallback(
    (step: StepId): void => {
      void loadColumnPage(loadScenes, dispatch, firstPageActions, step, 1);
    },
    [loadScenes],
  );
  const loadMore = useCallback(
    (step: StepId, page: number): void => {
      void loadColumnPage(loadScenes, dispatch, nextPageActions, step, page);
    },
    [loadScenes],
  );

  useEffect(() => {
    for (const step of allStepIds) reload(step);
  }, [reload]);

  return { columns: columnsOf(state), reload, loadMore };
};
