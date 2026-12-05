import { type InvalidPageNumber } from '@/domain/errors/validation/InvalidPageNumber';
import { type InvalidPageSize } from '@/domain/errors/validation/InvalidPageSize';
import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { parsePageNumber } from '@/domain/page/parsePageNumber';
import { parsePageSize } from '@/domain/page/parsePageSize';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';
import { type StepId } from '@/domain/step/StepId';

/**
 * A consulta de uma página de uma coluna de uma produção, com o tamanho de página do projeto. A
 * página vem como número, e a recusa dela, que não acontece para uma página que o próprio quadro
 * contou, chega como erro de validação.
 *
 * @param productionId - a produção do quadro
 * @param step - a etapa da coluna
 * @param page - o número da página, a partir de 1
 * @returns a consulta, ou `InvalidPageNumber`
 */
export const pageQueryOf = (
  productionId: ProductionId,
  step: StepId,
  page: number,
): Result<ScenePageQuery, InvalidPageNumber | InvalidPageSize> =>
  chainResult(parsePageNumber(page), (pageNumber) =>
    mapResult(parsePageSize(DEFAULT_PAGE_SIZE), (size) => ({
      productionId,
      step,
      page: pageNumber,
      size,
    })),
  );
