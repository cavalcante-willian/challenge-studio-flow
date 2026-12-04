import { type BoardState } from '@/domain/board/state/BoardState';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * Tudo o que a tela do quadro guarda: o estado do quadro, que é do domínio, o carregamento de cada
 * coluna, que é só da tela, e o aviso da última gravação que falhou. O reducer é o único escritor.
 */
export interface BoardViewState {
  readonly board: BoardState;
  readonly loads: Readonly<Record<StepId, ColumnLoad>>;
  /** Zero ou uma mensagem, em português: a da gravação que falhou, até o próximo movimento. */
  readonly notice: readonly string[];
}
