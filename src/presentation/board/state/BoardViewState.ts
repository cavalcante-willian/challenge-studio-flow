import { type BoardState } from '@/domain/board/state/BoardState';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * Tudo o que a tela do quadro guarda: o estado do quadro, que é do domínio, e o carregamento de
 * cada coluna, que é só da tela. O reducer é o único escritor.
 */
export interface BoardViewState {
  readonly board: BoardState;
  readonly loads: Readonly<Record<StepId, ColumnLoad>>;
}
