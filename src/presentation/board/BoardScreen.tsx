import { type ReactElement } from 'react';

import { Board } from '@/presentation/board/Board';
import { type BoardScreenProps } from '@/presentation/board/BoardScreenProps';
import { BoardToolbar } from '@/presentation/board/BoardToolbar';
import { useBoard } from '@/presentation/board/useBoard';
import { SceneDialog } from '@/presentation/scene/dialog/SceneDialog';
import { useSceneDialog } from '@/presentation/scene/dialog/useSceneDialog';

/**
 * A tela do quadro: liga o hook, que carrega as cenas e grava os movimentos, ao componente, que só
 * as mostra, e liga o diálogo, um por tela, que cria e edita. A cena que o servidor confirma no
 * diálogo é contada ao quadro.
 *
 * @param props - a produção do quadro e o que a página põe na linha de cima, ao lado do botão de
 *   criar
 * @returns a linha de cima, o quadro e o diálogo
 */
export const BoardScreen = ({ production, children }: BoardScreenProps): ReactElement => {
  const { id: productionId, steps } = production;
  const { columns, board, notice, reload, loadMore, drop, sceneSaved } = useBoard(
    productionId,
    steps,
  );
  const dialog = useSceneDialog({ board, saved: sceneSaved, productionId, steps });
  return (
    <div className='flex h-full flex-col gap-4'>
      <div className='flex flex-wrap items-end gap-4'>
        {children}
        <BoardToolbar onCreate={dialog.create} />
      </div>
      <Board
        columns={columns}
        notice={notice}
        onReload={reload}
        onLoadMore={loadMore}
        onDrop={drop}
        onOpen={dialog.open}
      />
      <SceneDialog
        steps={steps}
        view={dialog.view}
        feedback={dialog.feedback}
        onClose={dialog.close}
        onSubmit={dialog.submit}
      />
    </div>
  );
};
