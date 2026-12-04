import { type ReactElement, useState } from 'react';

import { studioHeadingOf } from '@/presentation/app/studioHeadingOf';
import { BoardScreen } from '@/presentation/board/BoardScreen';
import { ProductionPicker } from '@/presentation/production/ProductionPicker';
import { chosenProductionOf } from '@/presentation/production/chosenProductionOf';
import { productionListOf } from '@/presentation/production/productionListOf';
import { useProductions } from '@/presentation/production/useProductions';

/**
 * A página do estúdio: o título com o nome da produção, a escolha de produção e o quadro. O quadro
 * não espera as produções, e uma falha ao buscá-las não o esconde.
 *
 * @returns o título, a escolha e o quadro
 */
export const StudioPage = (): ReactElement => {
  const { view, reload } = useProductions();
  const [chosenId, setChosenId] = useState('');
  const chosen = chosenProductionOf(productionListOf(view), chosenId);
  return (
    <div className='flex h-full flex-col gap-4'>
      <div className='flex flex-wrap items-end justify-between gap-4'>
        <h1 className='text-2xl font-semibold'>{studioHeadingOf(chosen)}</h1>
        <ProductionPicker
          view={view}
          value={chosen.map(({ id }) => id).join('')}
          onChange={setChosenId}
          onRetry={reload}
        />
      </div>
      <BoardScreen />
    </div>
  );
};
