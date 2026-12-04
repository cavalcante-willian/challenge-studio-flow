import { type OperationId } from '@/domain/board/state/OperationId';
import { moveFailed } from '@/domain/board/state/moveFailed';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * A gravação do movimento falhou: o movimento sai dos pendentes, junto dos seguintes da mesma cena,
 * e a cena volta ao lugar que o servidor confirmou. A mensagem do erro vira o aviso da tela, e a
 * tela nunca mostra como salvo o que não foi.
 */
export const moveRefused = (
  state: BoardViewState,
  id: OperationId,
  message: string,
): BoardViewState => ({ ...state, board: moveFailed(state.board, id), notice: [message] });
