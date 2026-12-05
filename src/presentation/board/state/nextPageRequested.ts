import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { columnLoadOf } from '@/presentation/board/state/columnLoadOf';
import { whenReady } from '@/presentation/board/state/whenReady';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A coluna pediu a página seguinte: as cenas que já tem continuam na tela, e o "carregar mais"
 * passa a mostrar a espera. Numa coluna que ainda não tem a primeira página, não há o que mudar.
 */
export const nextPageRequested = (state: BoardViewState, step: StepId): BoardViewState =>
  withLoad(
    state,
    step,
    whenReady(columnLoadOf(state.loads, step), (ready) => ({
      ...ready,
      more: { kind: 'loading' },
    })),
  );
