import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';
import { type InstantSource } from '@/domain/time/ports/InstantSource';

/** As portas de que o caso de uso `moveScene` precisa. */
export interface MoveSceneDeps {
  /** Grava a etapa, a posição e o carimbo da atualização da cena no servidor. */
  readonly saver: ScenePlacementSaver;
  /** Registra o resultado do gesto: `scene.moved` ou `scene.move_rejected`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha o gesto até o servidor e os eventos. */
  readonly ids: IdSource;
  /** Diz que momento é este: mover é uma atualização, e a cena leva o instante em `updatedAt`. */
  readonly instants: InstantSource;
}
