import { type StepId } from '@/domain/step/StepId';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * O estado com o carregamento de uma coluna trocado. As outras colunas e o quadro ficam como
 * estavam, e o estado recebido não muda.
 */
export const withLoad = (
  state: BoardViewState,
  step: StepId,
  load: ColumnLoad,
): BoardViewState => ({
  ...state,
  loads: { ...state.loads, [step]: load },
});
