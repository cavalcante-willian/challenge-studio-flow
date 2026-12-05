import { type CreateScene } from '@/application/scene/createScene/CreateScene';
import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type UpdateScene } from '@/application/scene/updateScene/UpdateScene';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Scene } from '@/domain/scene/Scene';
import { type Steps } from '@/domain/step/Steps';

/** O que os envios do formulário da cena precisam: os casos de uso e onde contar o resultado. */
export interface SaveDeps {
  readonly createScene: CreateScene;
  readonly updateScene: UpdateScene;
  readonly moveScene: MoveScene;
  /** Conta ao quadro uma cena que o servidor confirmou, criada ou editada. */
  readonly saved: (scene: Scene) => void;
  /** A produção do quadro aberto, a que a cena nova pertence. */
  readonly productionId: ProductionId;
  /** As etapas da produção do quadro aberto, na ordem do fluxo. */
  readonly steps: Steps;
}
