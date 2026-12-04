import { type Result } from '@/domain/result/Result';
import { requireThat } from '@/domain/rule/requireThat';
import { type NoMove } from '@/presentation/board/dnd/NoMove';
import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';

/**
 * Recusa a cena solta sobre ela mesma: não há para onde ir, e nenhum pedido ao servidor.
 *
 * @param activeId - o identificador da cena arrastada
 * @param overId - o identificador do alvo
 */
export const requireOtherTarget = (activeId: string, overId: string): Result<string, NoMove> =>
  requireThat<string, NoMove>(
    (id) => id !== overId,
    () => nothingToMove,
  )(activeId);
