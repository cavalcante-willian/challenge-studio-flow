import { type DropTarget } from '@/domain/board/placement/DropTarget';
import { type Scene } from '@/domain/scene/Scene';
import { type Step } from '@/domain/step/Step';

/** O pedido de mover uma cena: qual é a cena, onde ela foi solta e o fluxo da produção dela. */
export interface MoveSceneCommand {
  readonly scene: Scene;
  /** O alvo da soltura (a coluna ou outra cena), que sabe calcular o lugar da cena. */
  readonly target: DropTarget;
  /** As etapas da produção da cena, na ordem do fluxo: a regra "só a seguinte" é a da lista. */
  readonly steps: readonly Step[];
}
