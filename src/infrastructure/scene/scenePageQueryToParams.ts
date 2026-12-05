import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Os parâmetros da consulta de uma página de cenas, sempre na mesma ordem: a produção, a coluna, a
 * ordenação e a página. A ordem é a da posição na coluna, com desempate pelo id, para a paginação
 * não pular nem repetir uma cena entre duas páginas; o campo e o sentido são fixos, e nunca
 * montados a partir de texto de fora. O limite vai sempre, para nunca depender do padrão do
 * servidor.
 */
export const scenePageQueryToParams = (query: ScenePageQuery): Record<string, string> => ({
  productionId: query.productionId,
  step: String(query.step),
  _sort: 'position,id',
  _order: 'asc,asc',
  _page: String(query.page),
  _limit: String(query.size),
});
