import { type CreateSceneError } from '@/application/scene/createScene/CreateSceneError';
import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';

/**
 * Registra o evento `scene.create_rejected`: a cena não foi criada. O nível sai da categoria do
 * erro (uma regra recusada é `info`, uma falha do servidor é `error`). Leva o gesto, o código do
 * erro e a categoria, e nunca a mensagem, o corpo da resposta nem o que a pessoa escreveu. Não
 * leva o id da cena, porque o motivo da recusa pode ser justamente não haver um.
 */
export const sceneCreateRejected = (
  log: LogRecorder,
  actionId: ActionId,
  error: CreateSceneError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'scene.create_rejected',
    logFieldOf('actionId', actionId),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
  );
