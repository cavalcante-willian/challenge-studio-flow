import { type Scene } from '@/domain/scene/Scene';
import { type SceneId } from '@/domain/scene/id/SceneId';

/** As props de um `SceneCard`. */
export interface SceneCardProps {
  /** A cena mostrada. */
  readonly scene: Scene;
  /** Se a cena tem um movimento que o servidor ainda não confirmou. */
  readonly pending: boolean;
  /** Chamado com o id da cena quando a pessoa a abre, por clique, Enter ou Espaço. */
  readonly onOpen: (id: SceneId) => void;
}
