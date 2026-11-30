import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';
import { invalidPositionError } from '@/domain/errors/validation/invalidPositionError';
import { type Result } from '@/domain/result/Result';
import { mapResult } from '@/domain/result/mapResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type Position } from '@/domain/scene/position/Position';
import { isValidPosition } from '@/domain/scene/position/rule/isValidPosition';
import { makeBrand } from '@/domain/value/makeBrand';

/** Cria uma `Position` a partir de um número lido de fora, depois de conferir que ela é válida. */
export const parsePosition = (value: number): Result<Position, InvalidPosition> =>
  mapResult(requireThat(isValidPosition, invalidPositionError)(value), (valid) =>
    makeBrand<number, 'Position'>(valid),
  );
