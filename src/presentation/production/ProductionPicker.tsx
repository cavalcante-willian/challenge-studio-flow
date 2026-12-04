import { type ReactElement } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { type ProductionPickerProps } from '@/presentation/production/ProductionPickerProps';
import { ProductionSelect } from '@/presentation/production/ProductionSelect';
import { ProductionsFailure } from '@/presentation/production/ProductionsFailure';
import { ProductionsLoading } from '@/presentation/production/ProductionsLoading';

/**
 * A escolha da produção, em cada estado da busca: o aviso de que carrega, a falha com o botão de
 * tentar de novo, ou a lista de escolha. Cada estado é uma peça, e este componente só escolhe qual.
 *
 * @param props - as produções, a escolhida, a escolha nova e o pedido de tentar de novo
 * @returns a peça do estado atual
 */
export const ProductionPicker = ({
  view,
  value,
  onChange,
  onRetry,
}: ProductionPickerProps): ReactElement =>
  matchKind<typeof view, ReactElement>(view, {
    loading: () => <ProductionsLoading />,
    failure: ({ message }) => <ProductionsFailure message={message} onRetry={onRetry} />,
    ready: ({ productions }) => (
      <ProductionSelect productions={productions} value={value} onChange={onChange} />
    ),
  });
