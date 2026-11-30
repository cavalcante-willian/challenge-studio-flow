import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Registra o evento `scene.moved` (`info`): o servidor confirmou a cena no lugar novo. Leva o
 * gesto, a cena e as etapas de origem e de destino, e nunca a cena inteira.
 */
export const sceneMoved = (
  log: LogRecorder,
  actionId: ActionId,
  original: Scene,
  confirmed: Scene,
): void =>
  logAt(
    log,
    'info',
    'scene.moved',
    logFieldOf('actionId', actionId),
    logFieldOf('sceneId', confirmed.id),
    logFieldOf('from', original.step),
    logFieldOf('to', confirmed.step),
  );
