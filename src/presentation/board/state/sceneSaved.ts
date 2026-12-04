import { scenesLoaded } from '@/domain/board/state/scenesLoaded';
import { type Scene } from '@/domain/scene/Scene';
import { type BoardViewState } from '@/presentation/board/state/BoardViewState';

/**
 * O servidor confirmou uma cena que a pessoa criou ou editou: ela passa a ser a confirmada, na
 * coluna da etapa dela e na ordem, no lugar da que havia. Criar e editar não são mostrados antes da
 * confirmação, e por isso não há pendente nem aviso a tirar.
 */
export const sceneSaved = (state: BoardViewState, scene: Scene): BoardViewState => ({
  ...state,
  board: scenesLoaded(state.board, [scene]),
});
