import { type Board } from '@/domain/board/Board';
import { type PendingMove } from '@/domain/board/state/PendingMove';

/**
 * O estado do quadro: o que o servidor **confirmou** e os movimentos **pendentes**, em ordem. A
 * tela mostra o confirmado com os pendentes por cima (`displayedBoard`), e a falha de um movimento
 * só tira o que é dele: guardar um retrato do quadro de antes desfaria também o que não falhou.
 */
export interface BoardState {
  readonly confirmed: Board;
  readonly pending: readonly PendingMove[];
}
