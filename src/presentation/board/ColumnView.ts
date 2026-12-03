import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';
import { type ColumnLoad } from '@/presentation/board/state/ColumnLoad';

/**
 * Uma coluna como a tela a mostra: a etapa, as cenas que chegaram, na ordem, e o estado do
 * carregamento dela.
 */
export interface ColumnView {
  readonly step: StepId;
  readonly scenes: readonly Scene[];
  readonly load: ColumnLoad;
}
