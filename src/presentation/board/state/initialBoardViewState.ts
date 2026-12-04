import { emptyBoardState } from '@/domain/board/state/emptyBoardState';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/** O estado de antes de qualquer pedido: o quadro vazio, nenhuma coluna pediu nada e sem aviso. */
export const initialBoardViewState: BoardViewState = {
  board: emptyBoardState,
  loads: {
    1: { kind: 'idle' },
    2: { kind: 'idle' },
    3: { kind: 'idle' },
    4: { kind: 'idle' },
    5: { kind: 'idle' },
  },
  notice: [],
};
