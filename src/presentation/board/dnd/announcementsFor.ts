import { type Announcements } from '@dnd-kit/core';

import { type ColumnView } from '@/presentation/board/ColumnView';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';
import { sceneTitleOf } from '@/presentation/board/dnd/sceneTitleOf';
import { targetLabelOf } from '@/presentation/board/dnd/targetLabelOf';

/**
 * Os anúncios do arrastar para o leitor de tela, em português e verdadeiros: dizem a cena pega, o
 * destino sob ela e como terminou. Soltar fora do quadro é dito como "fora de qualquer destino".
 *
 * @param columns - as colunas como a tela as mostra
 */
export const announcementsFor = (columns: readonly ColumnView[]): Announcements => ({
  onDragStart: ({ active }) => dragCopy.picked(sceneTitleOf(columns, String(active.id))),
  onDragOver: ({ over }) =>
    over === null ? dragCopy.overNothing : dragCopy.over(targetLabelOf(columns, String(over.id))),
  onDragEnd: ({ active, over }) => {
    const title = sceneTitleOf(columns, String(active.id));
    return over === null
      ? dragCopy.droppedOutside(title)
      : dragCopy.dropped(title, targetLabelOf(columns, String(over.id)));
  },
  onDragCancel: () => dragCopy.cancelled,
});
