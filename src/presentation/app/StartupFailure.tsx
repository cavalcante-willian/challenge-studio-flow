import { type ReactElement } from 'react';

import { type StartupFailureProps } from '@/presentation/app/StartupFailureProps';
import { appCopy } from '@/presentation/app/appCopy';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';

/**
 * A tela de quando a aplicação nem chega a subir, porque o ambiente não serve. Não há casos de uso
 * nem roteador para montar, e por isso ela só diz o que houve e o que conferir.
 *
 * @param props - a mensagem do erro de partida
 * @returns o título, a mensagem e a orientação
 */
export const StartupFailure = ({ message }: StartupFailureProps): ReactElement => (
  <main className='flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center'>
    <h1 className='text-2xl font-semibold'>{appCopy.startupFailureTitle}</h1>
    <ErrorMessages ids={['startup-failure']} messages={[message]} />
    <p className='text-sm text-muted-foreground'>{appCopy.startupFailureHint}</p>
  </main>
);
