import { type StartedApp } from '@/composition/StartedApp';
import { type EnvironmentSource } from '@/composition/environment/EnvironmentSource';
import { readEnvironment } from '@/composition/environment/readEnvironment';
import { startApp } from '@/composition/startApp';
import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { type GlobalErrorTarget } from '@/infrastructure/browser/GlobalErrorTarget';

/**
 * A inicialização: lê o ambiente e, se ele serve, sobe a aplicação, com os adaptadores, a captura
 * global de erros e os casos de uso. Se o ambiente não serve, devolve `InvalidEnvironment` sem
 * construir nem instalar nada, e a aplicação não chega a subir.
 *
 * @param target - a janela, onde a captura global escuta
 * @param source - de onde vem o ambiente; sem ela, o do Vite
 */
export const bootstrap = (
  target: GlobalErrorTarget,
  source?: EnvironmentSource,
): Result<StartedApp, InvalidEnvironment> =>
  mapResult(readEnvironment(source), (environment) => startApp(environment, target));
