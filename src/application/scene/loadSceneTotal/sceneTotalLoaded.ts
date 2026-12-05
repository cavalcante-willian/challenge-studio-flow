import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type ProductionId } from '@/domain/production/id/ProductionId';

/**
 * Registra o evento `scenes.total_loaded` (`info`): o total de cenas de uma produção chegou. Leva o
 * gesto, a produção e o total, e nunca as cenas.
 */
export const sceneTotalLoaded = (
  log: LogRecorder,
  actionId: ActionId,
  productionId: ProductionId,
  total: TotalCount,
): void =>
  logAt(
    log,
    'info',
    'scenes.total_loaded',
    logFieldOf('actionId', actionId),
    logFieldOf('productionId', productionId),
    logFieldOf('total', total),
  );
