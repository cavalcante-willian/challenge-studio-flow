import { type Scene } from '@/domain/scene/Scene';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type MoreScenes } from '@/presentation/board/state/MoreScenes';

/** As props de um `ColumnScenes`. */
export interface ColumnScenesProps {
  /** As cenas que chegaram, na ordem da coluna. */
  readonly scenes: readonly Scene[];
  /** As cenas com um movimento que o servidor ainda não confirmou. */
  readonly pendingSceneIds: readonly SceneId[];
  /** O que a coluna oferece depois delas. */
  readonly more: MoreScenes;
  /** Chamado com a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (page: number) => void;
  /** Chamado com o id da cena quando a pessoa a abre. */
  readonly onOpen: (id: SceneId) => void;
}
