import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * Registra o evento `scenes.total_load_superseded` (`debug`): um pedido mais novo da mesma produção
 * superou este, e o resultado dele, qualquer que seja, foi descartado. Não é falha, e por isso não
 * é `error`; é um detalhe para quem desenvolve, que a produção nunca recebe. Leva o gesto e a
 * produção.
 */
export const sceneTotalLoadSuperseded = (
  log: LogRecorder,
  actionId: ActionId,
  productionId: ProductionId,
): void =>
  logAt(
    log,
    'debug',
    'scenes.total_load_superseded',
    logFieldOf('actionId', actionId),
    logFieldOf('productionId', productionId),
  );
