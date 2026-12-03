import { type Placement } from '@/domain/board/placement/Placement';
import { type OperationId } from '@/domain/board/state/OperationId';
import { type SceneId } from '@/domain/scene/id/SceneId';

/**
 * Um movimento que a pessoa fez e o servidor ainda não confirmou: a cena e o lugar para onde ela
 * foi. Só mover e reordenar são mostrados antes da confirmação; criar e editar esperam por ela.
 */
export interface PendingMove {
  readonly id: OperationId;
  readonly sceneId: SceneId;
  readonly placement: Placement;
}
