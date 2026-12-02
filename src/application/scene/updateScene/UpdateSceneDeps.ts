import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type SceneSaver } from '@/domain/ports/SceneSaver';
import { type InstantSource } from '@/domain/time/ports/InstantSource';

/** As portas de que o caso de uso `updateScene` precisa. */
export interface UpdateSceneDeps {
  /** Grava a edição da cena no servidor. */
  readonly saver: SceneSaver;
  /** Registra o resultado do gesto: `scene.updated` ou `scene.update_rejected`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha o gesto até o servidor e os eventos. */
  readonly ids: IdSource;
  /** Diz que momento é este: editar é atualizar, e a cena leva o instante em `updatedAt`. */
  readonly instants: InstantSource;
}
