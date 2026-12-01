import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Registra o evento `scenes.load_failed`: a página não chegou. O nível sai da categoria do erro
 * (uma falha do servidor é `error`). Leva o gesto, a coluna, o código do erro e a categoria, e
 * nunca a mensagem nem o corpo da resposta.
 */
export const scenesLoadFailed = (
  log: LogRecorder,
  actionId: ActionId,
  query: ScenePageQuery,
  error: SceneGatewayError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'scenes.load_failed',
    logFieldOf('actionId', actionId),
    logFieldOf('step', query.step),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
  );
