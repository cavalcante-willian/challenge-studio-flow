import { type ReactElement } from 'react';

import { appCopy } from '@/presentation/app/appCopy';
import { reloadPage } from '@/presentation/app/reloadPage';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { Button } from '@/presentation/ui/button/Button';

/**
 * A tela que ocupa o lugar de uma árvore que quebrou ao renderizar: diz o que houve e oferece
 * recarregar a página. Não depende de nada que a árvore quebrada tenha montado, nem do roteador,
 * nem dos casos de uso.
 *
 * @returns o título, o aviso e o botão
 */
export const RecoveryScreen = (): ReactElement => (
  <main className='flex min-h-screen flex-col items-center justify-center gap-4 p-6 text-center'>
    <h1 className='text-2xl font-semibold'>{appCopy.recoveryTitle}</h1>
    <ErrorMessages ids={['recovery-message']} messages={[appCopy.recoveryMessage]} />
    <Button onClick={reloadPage}>{appCopy.reload}</Button>
  </main>
);
