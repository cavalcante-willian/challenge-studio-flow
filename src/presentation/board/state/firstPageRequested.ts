import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A coluna pediu a primeira página: passa a esperá-la. As cenas que já tinha continuam no quadro,
 * mas a tela mostra a espera, e não o que ficou para trás.
 */
export const firstPageRequested = (state: BoardViewState, step: StepId): BoardViewState =>
  withLoad(state, step, { kind: 'loading' });
