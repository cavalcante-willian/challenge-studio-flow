import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { makeBrand } from '@/domain/value/makeBrand';

/** Uma página de cenas para os testes: sem cenas e com total zero; cada campo se troca. */
export const aScenePage = (overrides: Partial<ScenePage> = {}): ScenePage => ({
  scenes: [],
  total: makeBrand<number, 'TotalCount'>(0),
  ...overrides,
});
