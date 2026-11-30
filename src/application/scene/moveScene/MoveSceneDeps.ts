import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';

/** As portas de que o caso de uso `moveScene` precisa. */
export interface MoveSceneDeps {
  readonly saver: ScenePlacementSaver;
}
