import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * Os parâmetros do pedido que só conta as cenas de uma produção: a produção e uma página de uma
 * cena, porque o total vem no cabeçalho, e não no corpo. O limite vai sempre, para nunca depender
 * do padrão do servidor.
 *
 * @param productionId - a produção
 * @returns os parâmetros, em ordem fixa
 */
export const sceneTotalQueryToParams = (productionId: ProductionId): Record<string, string> => ({
  productionId,
  _page: '1',
  _limit: '1',
});
