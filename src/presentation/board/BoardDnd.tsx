import { type ReactElement, useState } from 'react';

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  MouseSensor,
  TouchSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core';

import { type BoardDndProps } from '@/presentation/board/BoardDndProps';
import { announcementsFor } from '@/presentation/board/dnd/announcementsFor';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';
import { mouseSensorOptions } from '@/presentation/board/dnd/mouseSensorOptions';
import { touchSensorOptions } from '@/presentation/board/dnd/touchSensorOptions';
import { SceneCard } from '@/presentation/scene/card/SceneCard';

/**
 * O arrastar do quadro, atrás de uma peça nossa: os sensores (mouse, que começa depois de andar uma
 * distância mínima, toque, que só começa depois de uma espera, e teclado), os anúncios em português
 * para o leitor de tela e a sobreposição que acompanha a mão. Só diz ao `onDrop` qual cena foi
 * solta sobre qual alvo, e quem decide o que isso quer dizer é o domínio. Soltar fora de qualquer
 * alvo, ou cancelar, não pede nada.
 *
 * @param props - as colunas, o pedido de soltar e o que se arrasta
 * @returns o contexto do arrastar, com a sobreposição
 */
export const BoardDnd = ({ columns, onDrop, children }: BoardDndProps): ReactElement => {
  const [draggingIds, setDraggingIds] = useState<readonly string[]>([]);
  const sensors = useSensors(
    useSensor(MouseSensor, mouseSensorOptions),
    useSensor(TouchSensor, touchSensorOptions),
    useSensor(KeyboardSensor),
  );
  return (
    <DndContext
      sensors={sensors}
      accessibility={{
        announcements: announcementsFor(columns),
        screenReaderInstructions: { draggable: dragCopy.instructions },
      }}
      onDragStart={({ active }) => setDraggingIds([String(active.id)])}
      onDragCancel={() => setDraggingIds([])}
      onDragEnd={({ active, over }) => {
        setDraggingIds([]);
        if (over) onDrop(String(active.id), String(over.id));
      }}
    >
      {children}
      <DragOverlay>
        {columns
          .flatMap(({ scenes }) => scenes)
          .filter((scene) => draggingIds.includes(scene.id))
          .map((scene) => (
            <SceneCard key={scene.id} scene={scene} pending={false} onOpen={() => undefined} />
          ))}
      </DragOverlay>
    </DndContext>
  );
};
