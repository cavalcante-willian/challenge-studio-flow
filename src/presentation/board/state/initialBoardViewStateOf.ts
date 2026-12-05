import { emptyBoardStateOf } from '@/domain/board/state/emptyBoardStateOf';
import { type Step } from '@/domain/step/Step';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * O estado da tela antes de qualquer pedido: o quadro vazio das etapas da produção, nenhuma coluna
 * carregando e nenhum aviso.
 *
 * @param steps - as etapas da produção
 */
export const initialBoardViewStateOf = (steps: readonly Step[]): BoardViewState => ({
  board: emptyBoardStateOf(steps),
  loads: Object.fromEntries(steps.map(({ id }) => [id, { kind: 'idle' }])),
  notice: [],
});
