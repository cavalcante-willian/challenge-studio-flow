import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';
import { type SceneGatewayError } from '@/domain/ports/SceneGatewayError';
import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * Registra o evento `scenes.total_load_failed`: o total não chegou. O nível sai da categoria do
 * erro (uma falha do servidor é `error`). Leva o gesto, a produção, o código do erro e a categoria,
 * e nunca a mensagem nem o corpo da resposta.
 */
export const sceneTotalLoadFailed = (
  log: LogRecorder,
  actionId: ActionId,
  productionId: ProductionId,
  error: SceneGatewayError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'scenes.total_load_failed',
    logFieldOf('actionId', actionId),
    logFieldOf('productionId', productionId),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
  );
