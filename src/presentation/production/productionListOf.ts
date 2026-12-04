import { matchKind } from '@/domain/match/matchKind';
import { type Production } from '@/domain/production/Production';
import { type ProductionsView } from '@/presentation/production/ProductionsView';

/**
 * As produções que a tela já tem para oferecer: as que chegaram, ou nenhuma enquanto carrega ou
 * depois de uma falha.
 *
 * @param view - as produções como a tela as mostra
 * @returns a lista, vazia quando ainda não há
 */
export const productionListOf = (view: ProductionsView): readonly Production[] =>
  matchKind<ProductionsView, readonly Production[]>(view, {
    loading: () => [],
    failure: () => [],
    ready: ({ productions }) => productions,
  });
