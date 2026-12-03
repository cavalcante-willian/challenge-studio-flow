import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type Production } from '@/domain/production/Production';

/**
 * Registra o evento `productions.loaded` (`info`): as produções chegaram. Leva o gesto e quantas
 * vieram, e nunca os nomes nem as descrições.
 */
export const productionsLoaded = (
  log: LogRecorder,
  actionId: ActionId,
  productions: readonly Production[],
): void =>
  logAt(
    log,
    'info',
    'productions.loaded',
    logFieldOf('actionId', actionId),
    logFieldOf('count', productions.length),
  );
