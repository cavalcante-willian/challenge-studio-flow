import { type ReactElement } from 'react';

import { ProductionList } from '@/presentation/production/ProductionList';
import { productionCopy } from '@/presentation/production/productionCopy';
import { useProductions } from '@/presentation/production/useProductions';

/**
 * A página inicial: o título e a lista de produções, cada uma com o seu cartão. É daqui que a
 * pessoa escolhe em qual quadro vai trabalhar.
 *
 * @returns o título e a lista
 */
export const ProductionsPage = (): ReactElement => {
  const { view, reload } = useProductions();
  return (
    <div className='space-y-4'>
      <h1 className='text-2xl font-semibold'>{productionCopy.title}</h1>
      <ProductionList view={view} onRetry={reload} />
    </div>
  );
};
