import { type InvalidSceneId } from '@/domain/errors/validation/InvalidSceneId';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type PositionError } from '@/domain/scene/position/PositionError';

/**
 * Tudo o que pode impedir de criar uma cena: o identificador novo não vale (`InvalidSceneId`), não
 * há como calcular a posição do fim da coluna (`NoRoomForPosition` ou `InvalidPosition`) ou o
 * servidor não confirmou a gravação (`SceneGatewayError`).
 */
export type CreateSceneError = InvalidSceneId | PositionError | SceneGatewayError;
