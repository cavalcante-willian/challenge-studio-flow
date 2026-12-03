import { type ReactElement, useId } from 'react';

import { type ColumnFailureProps } from '@/presentation/board/ColumnFailureProps';
import { boardCopy } from '@/presentation/board/boardCopy';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { Button } from '@/presentation/ui/button/Button';

/**
 * A coluna que não recebeu a primeira página: a mensagem do erro, anunciada como alerta, e um botão
 * para tentar de novo. A falha chega à tela, e a coluna nunca fica vazia sem dizer por quê.
 *
 * @param props - a mensagem e o pedido de tentar de novo
 * @returns a mensagem e o botão
 */
export const ColumnFailure = ({ message, onRetry }: ColumnFailureProps): ReactElement => (
  <div className='space-y-2'>
    <ErrorMessages ids={[useId()]} messages={[message]} />
    <Button variant='outline' onClick={onRetry}>
      {boardCopy.retry}
    </Button>
  </div>
);
