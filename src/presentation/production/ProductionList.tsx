import { type ReactElement } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { ProductionCard } from '@/presentation/production/ProductionCard';
import { type ProductionListProps } from '@/presentation/production/ProductionListProps';
import { ProductionsFailure } from '@/presentation/production/ProductionsFailure';
import { ProductionsLoading } from '@/presentation/production/ProductionsLoading';
import { type ProductionsView } from '@/presentation/production/ProductionsView';
import { productionCopy } from '@/presentation/production/productionCopy';

/**
 * A lista de produções: um cartão para cada uma, ou o aviso de que estão chegando, de que não deu
 * para buscá-las (com a saída de tentar de novo) ou de que não há nenhuma. A lista vazia é uma
 * lista de zero ou um aviso, e por isso não decide nada.
 *
 * @param props - as produções e o pedido de tentar de novo
 * @returns a lista, ou o aviso
 */
export const ProductionList = ({ view, onRetry }: ProductionListProps): ReactElement =>
  matchKind<ProductionsView, ReactElement>(view, {
    loading: () => <ProductionsLoading />,
    failure: ({ message }) => <ProductionsFailure message={message} onRetry={onRetry} />,
    ready: ({ productions }) => (
      <>
        {(productions.length > 0 ? [] : [productionCopy.empty]).map((text) => (
          <p key='empty' className='text-sm text-muted-foreground'>
            {text}
          </p>
        ))}
        <ul className='grid gap-4 sm:grid-cols-2 xl:grid-cols-3'>
          {productions.map((production) => (
            <li key={production.id}>
              <ProductionCard production={production} />
            </li>
          ))}
        </ul>
      </>
    ),
  });
