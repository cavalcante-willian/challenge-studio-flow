import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';

/** As portas de que o caso de uso `moveScene` precisa. */
export interface MoveSceneDeps {
  /** Grava a etapa e a posição da cena no servidor. */
  readonly saver: ScenePlacementSaver;
  /** Registra o resultado do gesto: `scene.moved` ou `scene.move_rejected`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha o gesto até o servidor e os eventos. */
  readonly ids: IdSource;
}
