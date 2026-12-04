import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';

import { AppRoot } from '@/composition/AppRoot';
import { bootstrap } from '@/composition/bootstrap';
import { type EnvironmentSource } from '@/composition/environment/EnvironmentSource';
import { type GlobalErrorTarget } from '@/infrastructure/browser/GlobalErrorTarget';
import { StartupFailure } from '@/presentation/app/StartupFailure';

/**
 * Sobe a aplicação e a mostra no contêiner: se o ambiente serve, a raiz da interface; se não, a
 * tela que diz que a aplicação não pôde subir. A partida acontece uma vez, aqui, antes de o React
 * renderizar, e por isso o modo estrito não a repete.
 *
 * @param target - a janela, onde a captura global de erros escuta
 * @param container - o elemento onde a aplicação aparece
 * @param source - de onde vem o ambiente; sem ela, o do Vite
 */
export const mountApp = (
  target: GlobalErrorTarget,
  container: Element,
  source?: EnvironmentSource,
): void =>
  createRoot(container).render(
    <StrictMode>
      {bootstrap(target, source).resolve(
        (started) => (
          <AppRoot {...started} />
        ),
        ({ message }) => (
          <StartupFailure message={message} />
        ),
      )}
    </StrictMode>,
  );
