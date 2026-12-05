import { type ReactElement } from 'react';
import { Link } from 'react-router-dom';

import { ArrowLeftIcon } from 'lucide-react';

import { matchKind } from '@/domain/match/matchKind';
import { fromAbsence } from '@/domain/result/fromAbsence';
import { NotFoundPage } from '@/presentation/app/NotFoundPage';
import { type ProductionBoardProps } from '@/presentation/app/ProductionBoardProps';
import { appCopy } from '@/presentation/app/appCopy';
import { BoardScreen } from '@/presentation/board/BoardScreen';
import { ProductionsFailure } from '@/presentation/production/ProductionsFailure';
import { ProductionsLoading } from '@/presentation/production/ProductionsLoading';
import { type ProductionsView } from '@/presentation/production/ProductionsView';
import { productionListOf } from '@/presentation/production/productionListOf';
import { productionOfId } from '@/presentation/production/productionOfId';
import { useProductions } from '@/presentation/production/useProductions';

/**
 * O quadro de uma produção: o nome dela como título da página, o caminho de volta e o quadro,
 * só com as cenas dela e uma coluna para cada etapa do fluxo dela. O quadro espera a produção,
 * porque as colunas vêm das etapas que ela tem: enquanto ela chega mostra o aviso, se não deu
 * para buscá-la mostra a falha com a saída de tentar de novo, e se o servidor não a tem mostra
 * a página de "não encontrada", em vez de um quadro vazio.
 *
 * @param props - a produção
 * @returns o título, o caminho de volta e o quadro, ou o aviso
 */
export const ProductionBoard = ({ productionId }: ProductionBoardProps): ReactElement => {
  const { view, reload } = useProductions();
  return matchKind<ProductionsView, ReactElement>(view, {
    loading: () => <ProductionsLoading />,
    failure: ({ message }) => <ProductionsFailure message={message} onRetry={reload} />,
    ready: () =>
      fromAbsence(productionOfId(productionListOf(view), productionId)[0], () => undefined).resolve(
        (production) => (
          <BoardScreen key={production.id} production={production}>
            <h1 className='text-2xl font-semibold'>{production.name}</h1>
            <Link to='/' className='mr-auto inline-flex items-center gap-1 pb-1 text-sm underline'>
              <ArrowLeftIcon aria-hidden='true' className='size-4' />
              {appCopy.backToProductions}
            </Link>
          </BoardScreen>
        ),
        () => <NotFoundPage />,
      ),
  });
};
