import { type ReactElement, useId } from 'react';

import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { type ProductionsFailureProps } from '@/presentation/production/ProductionsFailureProps';
import { productionCopy } from '@/presentation/production/productionCopy';
import { Button } from '@/presentation/ui/button/Button';

/**
 * A falha ao buscar as produções: a mensagem do erro, como alerta, e o botão que busca de novo.
 *
 * @param props - a mensagem e o pedido de tentar de novo
 * @returns o alerta e o botão
 */
export const ProductionsFailure = ({ message, onRetry }: ProductionsFailureProps): ReactElement => {
  const id = useId();
  return (
    <div className='flex items-center gap-2'>
      <ErrorMessages ids={[id]} messages={[message]} />
      <Button variant='outline' onClick={onRetry}>
        {productionCopy.retry}
      </Button>
    </div>
  );
};
