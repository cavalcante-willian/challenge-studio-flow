import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapError } from '@/domain/result/mapError';
import { type Position } from '@/domain/scene/position/Position';
import { parsePosition } from '@/domain/scene/position/parsePosition';
import { numberFrom } from '@/infrastructure/json/numberFrom';

/** Lê a `position` do JSON: um inteiro seguro e não negativo, ou `MalformedResponse`. */
export const positionFrom = (value: unknown): Result<Position, MalformedResponse> =>
  chainResult(numberFrom(value), (number) =>
    mapError(parsePosition(number), malformedResponseError),
  );
