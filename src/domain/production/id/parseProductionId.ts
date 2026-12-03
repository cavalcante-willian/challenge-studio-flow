import { type InvalidProductionId } from '@/domain/errors/validation/InvalidProductionId';
import { invalidProductionIdError } from '@/domain/errors/validation/invalidProductionIdError';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { isNonBlankText } from '@/domain/text/rule/isNonBlankText';
import { makeBrand } from '@/domain/value/makeBrand';

/** O único ponto de criação de `ProductionId`: confere que o texto não é vazio e então o marca. */
export const parseProductionId = (text: string): Result<ProductionId, InvalidProductionId> =>
  mapResult(requireThat(isNonBlankText, invalidProductionIdError)(text), (valid) =>
    makeBrand<string, 'ProductionId'>(valid),
  );
