import { type InvalidPageNumber } from '@/domain/errors/validation/InvalidPageNumber';
import { invalidPageNumberError } from '@/domain/errors/validation/invalidPageNumberError';
import { type PageNumber } from '@/domain/page/PageNumber';
import { isPageNumber } from '@/domain/page/rule/isPageNumber';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { makeBrand } from '@/domain/value/makeBrand';

/** O único ponto de criação de `PageNumber`: confere que é um inteiro a partir de 1. */
export const parsePageNumber = (value: number): Result<PageNumber, InvalidPageNumber> =>
  mapResult(requireThat(isPageNumber, invalidPageNumberError)(value), (valid) =>
    makeBrand<number, 'PageNumber'>(valid),
  );
