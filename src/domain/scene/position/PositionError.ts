import { type NoRoomForPosition } from '@/domain/errors/ruleViolation/NoRoomForPosition';
import { type InvalidPosition } from '@/domain/errors/validation/InvalidPosition';

/** Os motivos pelos quais não se consegue calcular uma posição para a cena. */
export type PositionError = NoRoomForPosition | InvalidPosition;
