import { columnLoaded } from '@/domain/board/state/columnLoaded';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { readyLoad } from '@/presentation/board/state/readyLoad';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A primeira página da coluna chegou: as cenas dela passam a ser tudo o que o servidor confirmou
 * para a etapa, no lugar do que havia, e a coluna fica pronta, com uma página carregada.
 */
export const firstPageLoaded = (
  state: BoardViewState,
  step: StepId,
  scenes: readonly Scene[],
  total: TotalCount,
): BoardViewState =>
  withLoad(
    { ...state, board: columnLoaded(state.board, { step, scenes }) },
    step,
    readyLoad(1, total),
  );
