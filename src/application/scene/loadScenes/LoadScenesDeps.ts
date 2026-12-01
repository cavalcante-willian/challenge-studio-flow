import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type SceneFetcher } from '@/domain/ports/SceneFetcher';

/** As portas de que o caso de uso `loadScenes` precisa. */
export interface LoadScenesDeps {
  /** Busca a página de cenas no servidor. */
  readonly fetcher: SceneFetcher;
  /** Registra o resultado da busca: `scenes.loaded` ou `scenes.load_failed`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha a busca até o servidor e os eventos. */
  readonly ids: IdSource;
}
