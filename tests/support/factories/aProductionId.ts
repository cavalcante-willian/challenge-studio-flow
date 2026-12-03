import { type ProductionId } from '@/domain/production/id/ProductionId';
import { makeBrand } from '@/domain/value/makeBrand';

/** Um id de produção para os testes. */
export const aProductionId = (text: string): ProductionId =>
  makeBrand<string, 'ProductionId'>(text);
