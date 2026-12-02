import { type ActionId } from '@/domain/action/ActionId';
import { type LogRecorder } from '@/domain/log/LogRecorder';
import { logAt } from '@/domain/log/logAt';
import { logFieldOf } from '@/domain/log/logFieldOf';
import { type Scene } from '@/domain/scene/Scene';
import { type SceneChanges } from '@/domain/scene/edit/SceneChanges';
import { changedFieldNames } from '@/domain/scene/edit/changedFieldNames';

/**
 * Registra o evento `scene.updated` (`info`): o servidor confirmou a edição. Leva o gesto, a cena e
 * os **nomes** dos campos alterados, separados por vírgula, e nunca os valores: o texto de um
 * título pode ser sensível, o nome do campo não.
 */
export const sceneUpdated = (
  log: LogRecorder,
  actionId: ActionId,
  confirmed: Scene,
  changes: SceneChanges,
): void =>
  logAt(
    log,
    'info',
    'scene.updated',
    logFieldOf('actionId', actionId),
    logFieldOf('sceneId', confirmed.id),
    logFieldOf('fields', changedFieldNames(changes).join(',')),
  );
