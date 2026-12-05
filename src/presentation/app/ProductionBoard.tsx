import { type ReactElement } from 'react';
import { Link } from 'react-router-dom';

import { ArrowLeftIcon } from 'lucide-react';

import { type ProductionBoardProps } from '@/presentation/app/ProductionBoardProps';
import { appCopy } from '@/presentation/app/appCopy';
import { studioHeadingOf } from '@/presentation/app/studioHeadingOf';
import { BoardScreen } from '@/presentation/board/BoardScreen';
import { productionListOf } from '@/presentation/production/productionListOf';
import { productionOfId } from '@/presentation/production/productionOfId';
import { useProductions } from '@/presentation/production/useProductions';

/**
 * O quadro de uma produção: o nome dela como título da página, o caminho de volta à lista e o
 * quadro, só com as cenas dela. O quadro não espera as produções, e uma falha ao buscá-las não o
 * esconde: o título fica o da página até o nome chegar.
 *
 * @param props - a produção
 * @returns o título, o caminho de volta e o quadro
 */
export const ProductionBoard = ({ productionId }: ProductionBoardProps): ReactElement => {
  const { view } = useProductions();
  return (
    <BoardScreen key={productionId} productionId={productionId}>
      <h1 className='text-2xl font-semibold'>
        {studioHeadingOf(productionOfId(productionListOf(view), productionId))}
      </h1>
      <Link to='/' className='mr-auto inline-flex items-center gap-1 pb-1 text-sm underline'>
        <ArrowLeftIcon aria-hidden='true' className='size-4' />
        {appCopy.backToProductions}
      </Link>
    </BoardScreen>
  );
};
