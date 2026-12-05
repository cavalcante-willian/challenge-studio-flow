import { emptyBoardOf } from '@/domain/board/emptyBoardOf';
import { type BoardState } from '@/domain/board/state/BoardState';
import { type Step } from '@/domain/step/Step';

/**
 * O estado antes de qualquer carga: o quadro vazio das etapas da produção e nenhum movimento
 * pendente.
 *
 * @param steps - as etapas da produção
 */
export const emptyBoardStateOf = (steps: readonly Step[]): BoardState => ({
  confirmed: emptyBoardOf(steps),
  pending: [],
});
