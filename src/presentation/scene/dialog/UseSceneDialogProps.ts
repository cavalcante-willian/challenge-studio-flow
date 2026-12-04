import { type Board } from '@/domain/board/Board';
import { type Scene } from '@/domain/scene/Scene';

/** O que `useSceneDialog` precisa do quadro. */
export interface UseSceneDialogProps {
  /** O quadro como a tela o mostra: de onde saem a cena aberta e as colunas de destino. */
  readonly board: Board;
  /** Conta ao quadro uma cena que o servidor confirmou, criada ou editada. */
  readonly saved: (scene: Scene) => void;
}
