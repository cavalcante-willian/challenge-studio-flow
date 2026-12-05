import { type MoveScene } from '@/application/scene/moveScene/MoveScene';
import { type IdSource } from '@/domain/ports/IdSource';
import { type Step } from '@/domain/step/Step';
import { type StepId } from '@/domain/step/StepId';
import { type BoardAction } from '@/presentation/board/state/BoardAction';

/** O que `dropScene` precisa: o caso de uso, o nome dos movimentos e onde contar o resultado. */
export interface DropSceneDeps {
  readonly moveScene: MoveScene;
  /** As etapas da produção do quadro, na ordem do fluxo: a regra "só a seguinte" é a da lista. */
  readonly steps: readonly Step[];
  /** A fonte dos identificadores dos movimentos pendentes. */
  readonly ids: IdSource;
  /** Por onde as ações chegam ao reducer. */
  readonly dispatch: (action: BoardAction) => void;
  /** Pede de novo a primeira página de uma coluna. */
  readonly reload: (step: StepId) => void;
}
