import { type InvalidTransition } from '@/domain/errors/ruleViolation/InvalidTransition';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type PositionError } from '@/domain/scene/position/PositionError';

/**
 * Tudo o que pode impedir de mover uma cena: o fluxo não permite o movimento
 * (`InvalidTransition`), não há como calcular a posição (`NoRoomForPosition` ou `InvalidPosition`)
 * ou o servidor não confirmou a gravação (`SceneGatewayError`).
 */
export type MoveSceneError = InvalidTransition | PositionError | SceneGatewayError;
