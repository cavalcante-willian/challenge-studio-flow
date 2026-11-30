import { type SceneId } from '@/domain/scene/id/SceneId';
import { type Position } from '@/domain/scene/position/Position';
import { type StepId } from '@/domain/step/StepId';

/**
 * Uma cena do quadro, imutável: mudar a etapa devolve outra cena. Guarda o que o movimento entre
 * etapas e a ordem dentro da coluna precisam; os demais campos entram quando um caso de uso
 * passar a depender deles.
 */
export interface Scene {
  readonly id: SceneId;
  readonly step: StepId;
  readonly position: Position;
}
