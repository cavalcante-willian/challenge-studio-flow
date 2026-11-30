import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { type Scene } from '@/domain/scene/Scene';

/** O pedido de mover uma cena: qual é a cena e onde ela foi solta. */
export interface MoveSceneCommand {
  readonly scene: Scene;
  /** O alvo da soltura (a coluna ou outra cena), que sabe calcular o lugar da cena. */
  readonly target: DropTarget;
}
