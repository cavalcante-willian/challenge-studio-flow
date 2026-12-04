import { type ReactElement } from 'react';

import { type ColumnScenesProps } from '@/presentation/board/ColumnScenesProps';
import { DraggableSceneCard } from '@/presentation/board/DraggableSceneCard';
import { MoreFooter } from '@/presentation/board/MoreFooter';
import { boardCopy } from '@/presentation/board/boardCopy';

/**
 * As cenas de uma coluna que já recebeu a primeira página, uma por item de lista, cada uma
 * arrastável, e o rodapé do "carregar mais". Uma coluna sem cenas diz que está vazia: é um fato da
 * etapa, e não uma falta.
 *
 * @param props - as cenas, as pendentes, o que vem depois delas e os pedidos de mais e de abrir
 * @returns a lista, o aviso de vazia, se for o caso, e o rodapé
 */
export const ColumnScenes = ({
  scenes,
  pendingSceneIds,
  more,
  onLoadMore,
  onOpen,
}: ColumnScenesProps): ReactElement => (
  <>
    {(scenes.length > 0 ? [] : [boardCopy.emptyColumn]).map((text) => (
      <p key='empty' className='px-2 py-4 text-center text-sm text-muted-foreground'>
        {text}
      </p>
    ))}
    <ul className='space-y-2'>
      {scenes.map((scene) => (
        <li key={scene.id}>
          <DraggableSceneCard
            scene={scene}
            pending={pendingSceneIds.includes(scene.id)}
            onOpen={onOpen}
          />
        </li>
      ))}
    </ul>
    <MoreFooter more={more} onLoadMore={onLoadMore} />
  </>
);
