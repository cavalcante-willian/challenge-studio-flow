import { addScenes } from '@/domain/board/addScenes';
import { type BoardState } from '@/domain/board/state/BoardState';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Uma página de cenas chegou do servidor, sem trocar a coluna inteira, como no "carregar mais": as
 * cenas se juntam ao confirmado, e uma que já estava é trocada pela que chegou. Os movimentos
 * pendentes não mudam, e seguem por cima do que chegou.
 */
export const scenesLoaded = (state: BoardState, scenes: readonly Scene[]): BoardState => ({
  ...state,
  confirmed: addScenes(state.confirmed, scenes),
});
