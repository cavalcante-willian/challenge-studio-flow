import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { type Placement } from '@/domain/board/placement/Placement';
import { type Scene } from '@/domain/scene/Scene';

/**
 * O que soltar uma cena quer dizer, já conferido: a cena, o alvo, que o caso de uso recebe, e o
 * lugar que o alvo dá a ela, que a tela mostra enquanto o servidor não confirma.
 */
export interface MoveIntent {
  readonly scene: Scene;
  readonly target: DropTarget;
  readonly placement: Placement;
}
