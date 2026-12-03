import { type Column } from '@/domain/board/Column';
import { type NewScene } from '@/domain/scene/draft/NewScene';

/**
 * O pedido de criar uma cena: o que a pessoa escreveu e a primeira coluna, como a tela a tem. A
 * cena nasce na primeira etapa, ao fim dessa coluna, e por isso só as posições dela importam. Não
 * há id, etapa nem carimbo: o id sai da porta de identificadores, e os carimbos são do sistema.
 */
export interface CreateSceneCommand {
  readonly draft: NewScene;
  readonly column: Column;
}
