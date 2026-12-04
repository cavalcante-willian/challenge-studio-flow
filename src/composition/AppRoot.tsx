import { type ReactElement } from 'react';

import { type StartedApp } from '@/composition/StartedApp';
import { App } from '@/presentation/app/App';
import { AppErrorBoundary } from '@/presentation/app/AppErrorBoundary';
import { UseCasesProvider } from '@/presentation/context/UseCasesProvider';

/**
 * A raiz da interface: o limite de erro, os casos de uso que a partida montou e a aplicação. É a
 * composição que liga as três, e a interface só recebe o que lhe é dado.
 *
 * @param props - os casos de uso e o registrador de log da partida
 * @returns a aplicação, dentro dos casos de uso e do limite de erro
 */
export const AppRoot = ({ useCases, log }: StartedApp): ReactElement => (
  <AppErrorBoundary log={log}>
    <UseCasesProvider useCases={useCases}>
      <App />
    </UseCasesProvider>
  </AppErrorBoundary>
);
