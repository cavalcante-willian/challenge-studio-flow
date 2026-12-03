import { type ReactElement } from 'react';

import { type ColumnScenesProps } from '@/presentation/board/ColumnScenesProps';
import { MoreFooter } from '@/presentation/board/MoreFooter';
import { boardCopy } from '@/presentation/board/boardCopy';
import { SceneCard } from '@/presentation/scene/card/SceneCard';

/**
 * As cenas de uma coluna que já recebeu a primeira página, uma por item de lista, e o rodapé do
 * "carregar mais". Uma coluna sem cenas diz que está vazia: é um fato da etapa, e não uma falta.
 *
 * @param props - as cenas, o que vem depois delas e o pedido de mais
 * @returns a lista, o aviso de vazia, se for o caso, e o rodapé
 */
export const ColumnScenes = ({ scenes, more, onLoadMore }: ColumnScenesProps): ReactElement => (
  <>
    {(scenes.length > 0 ? [] : [boardCopy.emptyColumn]).map((text) => (
      <p key='empty' className='px-2 py-4 text-center text-sm text-muted-foreground'>
        {text}
      </p>
    ))}
    <ul className='space-y-2'>
      {scenes.map((scene) => (
        <li key={scene.id}>
          <SceneCard scene={scene} />
        </li>
      ))}
    </ul>
    <MoreFooter more={more} onLoadMore={onLoadMore} />
  </>
);
