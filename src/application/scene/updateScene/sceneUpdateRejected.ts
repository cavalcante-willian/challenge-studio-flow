import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { changedFieldNames } from '@/domain/scene/edit/changedFieldNames';

/**
 * Registra o evento `scene.update_rejected`: a edição não foi gravada. O nível sai da categoria do
 * erro (uma cena que sumiu é `warn`, uma falha do servidor é `error`). Leva o gesto, a cena, o
 * código do erro, a categoria e os nomes dos campos que se tentou alterar, e nunca a mensagem, o
 * corpo da resposta nem os valores.
 */
export const sceneUpdateRejected = (
  log: LogRecorder,
  actionId: ActionId,
  scene: Scene,
  changes: SceneChanges,
  error: SceneGatewayError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'scene.update_rejected',
    logFieldOf('actionId', actionId),
    logFieldOf('sceneId', scene.id),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
    logFieldOf('fields', changedFieldNames(changes).join(',')),
  );
