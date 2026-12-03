import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { withLoad } from '@/presentation/board/state/withLoad';

/**
 * A primeira página da coluna não chegou: a coluna mostra a mensagem do erro e oferece tentar de
 * novo. O quadro não muda, e nada é mostrado como carregado.
 */
export const firstPageFailed = (
  state: BoardViewState,
  step: StepId,
  message: string,
): BoardViewState => withLoad(state, step, { kind: 'failure', message });
