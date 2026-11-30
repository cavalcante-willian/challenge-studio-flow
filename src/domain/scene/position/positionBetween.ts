import { noRoomForPositionError } from '@/domain/errors/ruleViolation/noRoomForPositionError';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { requireThat } from '@/domain/rule/requireThat';
import { type Position } from '@/domain/scene/position/Position';
import { type PositionError } from '@/domain/scene/position/PositionError';
import { type PositionGap } from '@/domain/scene/position/PositionGap';
import { parsePosition } from '@/domain/scene/position/parsePosition';
import { hasRoomBetween } from '@/domain/scene/position/rule/hasRoomBetween';

/**
 * A posição no meio do vão, arredondada para baixo, ou `NoRoomForPosition` se não cabe um
 * inteiro entre os limites.
 */
export const positionBetween = (gap: PositionGap): Result<Position, PositionError> =>
  chainResult(requireThat(hasRoomBetween, noRoomForPositionError)(gap), ({ lower, upper }) =>
    parsePosition(Math.floor((lower + upper) / 2)),
  );
