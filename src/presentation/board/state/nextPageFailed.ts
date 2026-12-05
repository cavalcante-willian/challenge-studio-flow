import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { whenReady } from '@/presentation/board/state/whenReady';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A página seguinte não chegou: as cenas que a coluna já tinha ficam como estavam, e o "carregar
 * mais" mostra a mensagem e oferece pedir a mesma página de novo.
 */
export const nextPageFailed = (
  state: BoardViewState,
  step: StepId,
  message: string,
): BoardViewState =>
  withLoad(
    state,
    step,
    whenReady(columnLoadOf(state.loads, step), (ready) => ({
      ...ready,
      more: { kind: 'failed', page: ready.pages + 1, message },
    })),
  );
