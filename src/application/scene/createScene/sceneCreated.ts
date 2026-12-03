import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Registra o evento `scene.created` (`info`): o servidor confirmou a cena nova. Leva o gesto, a
 * cena e a etapa em que ela nasceu, e nunca o título nem os outros campos que a pessoa escreveu.
 */
export const sceneCreated = (log: LogRecorder, actionId: ActionId, confirmed: Scene): void =>
  logAt(
    log,
    'info',
    'scene.created',
    logFieldOf('actionId', actionId),
    logFieldOf('sceneId', confirmed.id),
    logFieldOf('step', confirmed.step),
  );
