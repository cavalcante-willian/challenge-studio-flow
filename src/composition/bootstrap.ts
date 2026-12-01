import { type UseCases } from '@/application/UseCases';
import { browserFetcher } from '@/composition/browserFetcher';
import { buildAdapters } from '@/composition/buildAdapters';
import { buildUseCases } from '@/composition/buildUseCases';
import { type EnvironmentSource } from '@/composition/environment/EnvironmentSource';
import { readEnvironment } from '@/composition/environment/readEnvironment';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';

/**
 * A inicialização: lê o ambiente, constrói os adaptadores e monta os casos de uso. Se o ambiente
 * não serve, devolve `InvalidEnvironment` sem construir nada, e a aplicação não chega a subir.
 */
export const bootstrap = (source?: EnvironmentSource): Result<UseCases, InvalidEnvironment> =>
  mapResult(readEnvironment(source), (environment) =>
    buildUseCases(buildAdapters(environment, browserFetcher)),
  );
