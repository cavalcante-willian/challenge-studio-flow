import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type SceneCounter } from '@/domain/ports/SceneCounter';

/** As portas de que o caso de uso `loadSceneTotal` precisa. */
export interface LoadSceneTotalDeps {
  /** Conta as cenas da produção no servidor. */
  readonly counter: SceneCounter;
  /** Registra o resultado da contagem: `scenes.total_loaded` ou `scenes.total_load_failed`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha a contagem até o servidor e os eventos. */
  readonly ids: IdSource;
}
