import { scenesLoaded } from '@/domain/board/state/scenesLoaded';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { readyLoad } from '@/presentation/board/state/readyLoad';
import { whenReady } from '@/presentation/board/state/whenReady';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A página seguinte chegou: as cenas dela se juntam às que a coluna já tinha, cada uma no seu
 * lugar, e a coluna passa a ter uma página a mais. Uma cena que já estava no quadro é trocada pela
 * que chegou, e nenhuma aparece duas vezes.
 */
export const nextPageLoaded = (
  state: BoardViewState,
  step: StepId,
  scenes: readonly Scene[],
  total: TotalCount,
): BoardViewState =>
  withLoad(
    { ...state, board: scenesLoaded(state.board, scenes) },
    step,
    whenReady(columnLoadOf(state.loads, step), (ready) => readyLoad(ready.pages + 1, total)),
  );
