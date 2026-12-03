import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Registra o evento `scenes.load_superseded` (`debug`): um pedido mais novo da mesma coluna superou
 * este, e o resultado dele, qualquer que seja, foi descartado. Não é falha, e por isso não é
 * `error`; é um detalhe para quem desenvolve, que a produção nunca recebe. Leva o gesto e a coluna,
 * e nunca as cenas nem o motivo técnico.
 */
export const scenesLoadSuperseded = (
  log: LogRecorder,
  actionId: ActionId,
  query: ScenePageQuery,
): void =>
  logAt(
    log,
    'debug',
    'scenes.load_superseded',
    logFieldOf('actionId', actionId),
    logFieldOf('step', query.step),
  );
