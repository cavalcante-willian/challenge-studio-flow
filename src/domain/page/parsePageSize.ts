import { type InvalidPageSize } from '@/domain/errors/validation/InvalidPageSize';
import { invalidPageSizeError } from '@/domain/errors/validation/invalidPageSizeError';
import { type PageSize } from '@/domain/page/PageSize';
import { isPageSize } from '@/domain/page/rule/isPageSize';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { makeBrand } from '@/domain/value/makeBrand';

/**
 * O único ponto de criação de `PageSize`: confere que é um inteiro de 1 até `MAX_PAGE_SIZE`. Um
 * tamanho acima do teto é erro de quem pede, e não é cortado em silêncio.
 */
export const parsePageSize = (value: number): Result<PageSize, InvalidPageSize> =>
  mapResult(requireThat(isPageSize, invalidPageSizeError)(value), (valid) =>
    makeBrand<number, 'PageSize'>(valid),
  );
