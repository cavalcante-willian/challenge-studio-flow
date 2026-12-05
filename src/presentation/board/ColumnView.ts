import { type Scene } from '@/domain/scene/Scene';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * Uma coluna como a tela a mostra: a etapa, o nome dela, as cenas que chegaram, na ordem, o estado
 * do carregamento dela e quais das cenas têm um movimento ainda não confirmado.
 */
export interface ColumnView {
  readonly step: StepId;
  readonly label: string;
  readonly scenes: readonly Scene[];
  readonly load: ColumnLoad;
  readonly pendingSceneIds: readonly SceneId[];
}
