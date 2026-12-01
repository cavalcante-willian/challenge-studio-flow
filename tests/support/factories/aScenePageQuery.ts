import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma consulta para os testes: a página 1 da etapa 2, com 20 itens; cada campo se troca. */
export const aScenePageQuery = (overrides: Partial<ScenePageQuery> = {}): ScenePageQuery => ({
  step: 2,
  page: makeBrand<number, 'PageNumber'>(1),
  size: makeBrand<number, 'PageSize'>(20),
  ...overrides,
});
