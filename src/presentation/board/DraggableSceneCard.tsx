import { type ReactElement } from 'react';

import { useDraggable, useDroppable } from '@dnd-kit/core';
import { GripVerticalIcon } from 'lucide-react';

import { type DraggableSceneCardProps } from '@/presentation/board/DraggableSceneCardProps';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';
import { SceneCard } from '@/presentation/scene/card/SceneCard';
import { Button } from '@/presentation/ui/button/Button';
import { cn } from '@/presentation/ui/cn';

/**
 * O cartão de uma cena que se arrasta e que também é alvo de soltura: soltar uma cena sobre ela a
 * põe no lugar dela. O arrastar nasce de uma alça própria, um botão com nome, e não do cartão
 * inteiro, e por isso o cartão não disputa o teclado com mais nada. Enquanto a cena é arrastada, o
 * cartão no lugar de origem fica apagado, e quem acompanha a mão é a sobreposição.
 *
 * @param props - a cena, se ela está pendente e o pedido de abri-la
 * @returns o cartão com a alça
 */
export const DraggableSceneCard = ({
  scene,
  pending,
  onOpen,
}: DraggableSceneCardProps): ReactElement => {
  const { setNodeRef: setDropRef } = useDroppable({ id: scene.id });
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, isDragging } = useDraggable({
    id: scene.id,
    attributes: { roleDescription: dragCopy.roleDescription },
  });
  return (
    <div
      ref={(node) => {
        setDropRef(node);
        setNodeRef(node);
      }}
      className={cn('relative', { 'opacity-40': isDragging })}
    >
      <SceneCard scene={scene} pending={pending} onOpen={onOpen} />
      <Button
        ref={setActivatorNodeRef}
        variant='ghost'
        size='icon'
        className='absolute right-1 top-1 size-8 touch-none'
        aria-label={dragCopy.handleLabel(scene.title)}
        {...attributes}
        {...listeners}
      >
        <GripVerticalIcon aria-hidden='true' />
      </Button>
    </div>
  );
};
