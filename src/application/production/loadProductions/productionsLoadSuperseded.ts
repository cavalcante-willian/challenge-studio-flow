import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';

/**
 * Registra o evento `productions.load_superseded` (`debug`): uma busca mais nova superou esta, e o
 * resultado dela, qualquer que seja, foi descartado. Não é falha, e por isso não é `error`; é um
 * detalhe para quem desenvolve, que a produção nunca recebe. Leva só o gesto.
 */
export const productionsLoadSuperseded = (log: LogRecorder, actionId: ActionId): void =>
  logAt(log, 'debug', 'productions.load_superseded', logFieldOf('actionId', actionId));
