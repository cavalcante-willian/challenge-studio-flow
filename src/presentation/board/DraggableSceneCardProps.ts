import { type Scene } from '@/domain/scene/Scene';

/** As props de um `DraggableSceneCard`. */
export interface DraggableSceneCardProps {
  /** A cena mostrada. */
  readonly scene: Scene;
  /** Se a cena tem um movimento que o servidor ainda não confirmou. */
  readonly pending: boolean;
}
