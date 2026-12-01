import { type InvalidTotalCount } from '@/domain/errors/validation/InvalidTotalCount';
import { invalidTotalCountError } from '@/domain/errors/validation/invalidTotalCountError';
import { isNonNegativeSafeInteger } from '@/domain/number/rule/isNonNegativeSafeInteger';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { makeBrand } from '@/domain/value/makeBrand';

/** O único ponto de criação de `TotalCount`: confere que é um inteiro seguro e não negativo. */
export const parseTotalCount = (value: number): Result<TotalCount, InvalidTotalCount> =>
  mapResult(requireThat(isNonNegativeSafeInteger, invalidTotalCountError)(value), (valid) =>
    makeBrand<number, 'TotalCount'>(valid),
  );
