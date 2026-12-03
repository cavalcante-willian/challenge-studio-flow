import { type Scene } from '@/domain/scene/Scene';
import { type MoreScenes } from '@/presentation/board/state/MoreScenes';

/** As props de um `ColumnScenes`. */
export interface ColumnScenesProps {
  /** As cenas que chegaram, na ordem da coluna. */
  readonly scenes: readonly Scene[];
  /** O que a coluna oferece depois delas. */
  readonly more: MoreScenes;
  /** Chamado com a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (page: number) => void;
}
