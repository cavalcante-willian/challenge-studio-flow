import { type ReactElement } from 'react';
import { useParams } from 'react-router-dom';

import { parseProductionId } from '@/domain/production/id/parseProductionId';
import { NotFoundPage } from '@/presentation/app/NotFoundPage';
import { ProductionBoard } from '@/presentation/app/ProductionBoard';

/**
 * A página do quadro de uma produção, na rota `/producoes/:productionId`. O identificador vem do
 * endereço, que é texto de fora: um identificador que o domínio recusa leva à página de "não
 * encontrada", e não a um quadro vazio.
 *
 * @returns o quadro da produção, ou a página de "não encontrada"
 */
export const ProductionPage = (): ReactElement => {
  const { productionId } = useParams();
  return parseProductionId(productionId ?? '').resolve(
    (id) => <ProductionBoard productionId={id} />,
    () => <NotFoundPage />,
  );
};
