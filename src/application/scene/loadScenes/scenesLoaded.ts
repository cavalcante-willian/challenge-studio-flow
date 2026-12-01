import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type ScenePage } from '@/domain/scene/page/ScenePage';
import { type ScenePageQuery } from '@/domain/scene/page/ScenePageQuery';

/**
 * Registra o evento `scenes.loaded` (`info`): uma página de uma coluna chegou. Leva o gesto, a
 * coluna, quantas cenas vieram e o total da coluna, e nunca as cenas.
 */
export const scenesLoaded = (
  log: LogRecorder,
  actionId: ActionId,
  query: ScenePageQuery,
  page: ScenePage,
): void =>
  logAt(
    log,
    'info',
    'scenes.loaded',
    logFieldOf('actionId', actionId),
    logFieldOf('step', query.step),
    logFieldOf('count', page.scenes.length),
    logFieldOf('total', page.total),
  );
