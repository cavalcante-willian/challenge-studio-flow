import { type Board } from '@/domain/board/Board';
import { type Column } from '@/domain/board/Column';
import { type StepId } from '@/domain/step/StepId';

/**
 * A coluna de uma etapa. Uma etapa que o quadro não tem é uma coluna vazia, e por isso quem lê não
 * decide nada: não há coluna que falte, só coluna sem cenas.
 *
 * @param board - o quadro
 * @param step - a etapa
 */
export const columnOf = (board: Board, step: StepId): Column => board[step] ?? { step, scenes: [] };
