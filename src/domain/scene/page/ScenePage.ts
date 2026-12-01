import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';

/**
 * Uma página de cenas de uma coluna, já na ordem da coluna, e o total de cenas dela contando todas
 * as páginas. O total vem do servidor, e por isso o contador da coluna não precisa carregar os
 * itens.
 */
export interface ScenePage {
  readonly scenes: readonly Scene[];
  readonly total: TotalCount;
}
