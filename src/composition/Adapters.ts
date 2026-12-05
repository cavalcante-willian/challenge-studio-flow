import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type IdSource } from '@/domain/ports/IdSource';
import { type ProductionFetcher } from '@/domain/ports/ProductionFetcher';
import { type SceneCounter } from '@/domain/ports/SceneCounter';
import { type SceneCreator } from '@/domain/ports/SceneCreator';
import { type SceneFetcher } from '@/domain/ports/SceneFetcher';
import { type ScenePlacementSaver } from '@/domain/ports/ScenePlacementSaver';
import { type SceneSaver } from '@/domain/ports/SceneSaver';
import { type InstantSource } from '@/domain/time/ports/InstantSource';

/** Os adaptadores já construídos, que os casos de uso recebem pelas suas portas. */
export interface Adapters {
  readonly ids: IdSource;
  readonly instants: InstantSource;
  readonly log: LogRecorder;
  readonly fetcher: SceneFetcher;
  readonly counter: SceneCounter;
  readonly placementSaver: ScenePlacementSaver;
  readonly sceneSaver: SceneSaver;
  readonly sceneCreator: SceneCreator;
  readonly productionFetcher: ProductionFetcher;
}
