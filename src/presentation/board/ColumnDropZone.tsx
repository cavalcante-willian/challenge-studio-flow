import { type ReactElement } from 'react';

import { useDroppable } from '@dnd-kit/core';

import { type ColumnDropZoneProps } from '@/presentation/board/ColumnDropZoneProps';
import { columnDropId } from '@/presentation/board/dnd/columnDropId';
import { cn } from '@/presentation/ui/cn';

/**
 * A área de uma coluna como alvo de soltura: soltar uma cena nela a leva para o fim da coluna. Só
 * destaca a borda quando há uma cena sobre ela. Não decide se o destino é permitido: quem decide
 * é a regra do fluxo, no domínio, quando a cena é solta.
 *
 * @param props - a etapa e o conteúdo
 * @returns a área rolável da coluna
 */
export const ColumnDropZone = ({ step, children }: ColumnDropZoneProps): ReactElement => {
  const { setNodeRef, isOver } = useDroppable({ id: columnDropId(step) });
  return (
    <div
      ref={setNodeRef}
      className={cn('flex-1 space-y-2 overflow-y-auto rounded-b-lg border-2 border-transparent', {
        'border-primary': isOver,
      })}
    >
      {children}
    </div>
  );
};
