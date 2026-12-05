import { type Board } from '@/domain/board/Board';
import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type Scene } from '@/domain/scene/Scene';
import { type Steps } from '@/domain/step/Steps';

/** O que `useSceneDialog` precisa do quadro. */
export interface UseSceneDialogProps {
  /** O quadro como a tela o mostra: de onde saem a cena aberta e as colunas de destino. */
  readonly board: Board;
  /** Conta ao quadro uma cena que o servidor confirmou, criada ou editada. */
  readonly saved: (scene: Scene) => void;
  /** A produção do quadro aberto, a que a cena criada pelo diálogo pertence. */
  readonly productionId: ProductionId;
  /** As etapas da produção do quadro, na ordem do fluxo. */
  readonly steps: Steps;
}
