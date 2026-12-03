import { emptyBoard } from '@/domain/board/emptyBoard';
import { type BoardState } from '@/domain/board/state/BoardState';

/** O estado antes de qualquer carga: o quadro vazio e nenhum movimento pendente. */
export const emptyBoardState: BoardState = { confirmed: emptyBoard, pending: [] };
