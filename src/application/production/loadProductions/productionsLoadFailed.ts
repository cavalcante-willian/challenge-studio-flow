import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { logLevelOf } from '@/domain/log/logLevelOf';
import { type ProductionGatewayError } from '@/domain/ports/ProductionGatewayError';

/**
 * Registra o evento `productions.load_failed`: as produções não chegaram. O nível sai da categoria
 * do erro (uma falha do servidor é `error`). Leva o gesto, o código do erro e a categoria, e nunca
 * a mensagem nem o corpo da resposta.
 */
export const productionsLoadFailed = (
  log: LogRecorder,
  actionId: ActionId,
  error: ProductionGatewayError,
): void =>
  logAt(
    log,
    logLevelOf[error.category],
    'productions.load_failed',
    logFieldOf('actionId', actionId),
    logFieldOf('code', error.code),
    logFieldOf('category', error.category),
  );
