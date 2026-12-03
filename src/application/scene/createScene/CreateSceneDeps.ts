import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type SceneCreator } from '@/domain/ports/SceneCreator';
import { type InstantSource } from '@/domain/time/ports/InstantSource';

/** As portas de que o caso de uso `createScene` precisa. */
export interface CreateSceneDeps {
  /** Grava a cena nova no servidor. */
  readonly creator: SceneCreator;
  /** Registra o resultado do gesto: `scene.created` ou `scene.create_rejected`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` do gesto e o `id` da cena nova. */
  readonly ids: IdSource;
  /** Diz que momento é este: a cena nova leva o instante em `createdAt` e em `updatedAt`. */
  readonly instants: InstantSource;
}
