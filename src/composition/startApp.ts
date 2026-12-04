import { type StartedApp } from '@/composition/StartedApp';
import { browserFetcher } from '@/composition/browserFetcher';
import { buildAdapters } from '@/composition/buildAdapters';
import { buildUseCases } from '@/composition/buildUseCases';
import { type Environment } from '@/composition/environment/Environment';
import { type GlobalErrorTarget } from '@/infrastructure/browser/GlobalErrorTarget';
import { captureGlobalErrors } from '@/infrastructure/browser/captureGlobalErrors';

/**
 * Sobe a aplicação num ambiente que já foi conferido: constrói os adaptadores, instala a captura
 * global de erros, que registra no mesmo registrador dos adaptadores, e monta os casos de uso.
 *
 * @param environment - o ambiente lido e conferido
 * @param target - a janela, onde a captura global escuta
 * @returns os casos de uso e o registrador, para a interface
 */
export const startApp = (environment: Environment, target: GlobalErrorTarget): StartedApp => {
  const adapters = buildAdapters(environment, browserFetcher);
  captureGlobalErrors(target, adapters.log);
  return { useCases: buildUseCases(adapters), log: adapters.log };
};
