import { type MoveSceneError } from '@/application/scene/moveScene/MoveSceneError';
import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Registra o evento `scene.move_rejected`: o movimento não aconteceu. O nível sai da categoria do
 * erro (uma regra recusada é `info`, uma cena que sumiu é `warn`, uma falha do servidor é
 * `error`). Leva o código do erro e a categoria, e nunca a mensagem nem o corpo da resposta.
 */
export const sceneMoveRejected = (
  log: LogRecorder,
  actionId: ActionId,
  scene: Scene,
  error: MoveSceneError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'scene.move_rejected',
    logFieldOf('actionId', actionId),
    logFieldOf('sceneId', scene.id),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
  );
