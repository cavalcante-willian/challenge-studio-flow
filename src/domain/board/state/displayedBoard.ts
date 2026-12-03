import { type Board } from '@/domain/board/Board';
import { moveSceneTo } from '@/domain/board/moveSceneTo';
import { type BoardState } from '@/domain/board/state/BoardState';

/**
 * O que a tela mostra: o quadro confirmado com os movimentos pendentes aplicados por cima, na
 * ordem em que a pessoa os fez. Dois movimentos da mesma cena se compõem: o segundo parte de onde o
 * primeiro a deixou.
 */
export const displayedBoard = ({ confirmed, pending }: BoardState): Board =>
  pending.reduce((board, move) => moveSceneTo(board, move.sceneId, move.placement), confirmed);
