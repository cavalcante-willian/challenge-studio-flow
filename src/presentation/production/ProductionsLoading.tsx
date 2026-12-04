import { type ReactElement } from 'react';

import { productionCopy } from '@/presentation/production/productionCopy';

/**
 * O aviso de que as produções ainda estão chegando. É um `status`, e por isso o leitor de tela o
 * anuncia sem tirar o foco de onde está.
 *
 * @returns o aviso
 */
export const ProductionsLoading = (): ReactElement => (
  <p role='status' className='text-sm text-muted-foreground'>
    {productionCopy.loading}
  </p>
);
