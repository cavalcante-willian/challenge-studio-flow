import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type ProductionFetcher } from '@/domain/ports/ProductionFetcher';

/** As portas de que o caso de uso `loadProductions` precisa. */
export interface LoadProductionsDeps {
  /** Busca as produções no servidor. */
  readonly fetcher: ProductionFetcher;
  /** Registra o resultado da busca: `productions.loaded` ou `productions.load_failed`. */
  readonly log: LogRecorder;
  /** Gera o `ActionId` que acompanha a busca até o servidor e os eventos. */
  readonly ids: IdSource;
}
