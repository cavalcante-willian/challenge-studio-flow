import { type ReactElement } from 'react';

import { Board } from '@/presentation/board/Board';
import { BoardToolbar } from '@/presentation/board/BoardToolbar';
import { useBoard } from '@/presentation/board/useBoard';
import { SceneDialog } from '@/presentation/scene/dialog/SceneDialog';
import { useSceneDialog } from '@/presentation/scene/dialog/useSceneDialog';

/**
 * A tela do quadro: liga o hook, que carrega as cenas e grava os movimentos, ao componente, que só
 * as mostra, e liga o diálogo, um por tela, que cria e edita. A cena que o servidor confirma no
 * diálogo é contada ao quadro.
 *
 * @returns a barra, o quadro e o diálogo
 */
export const BoardScreen = (): ReactElement => {
  const { columns, board, notice, reload, loadMore, drop, sceneSaved } = useBoard();
  const dialog = useSceneDialog({ board, saved: sceneSaved });
  return (
    <div className='flex h-full flex-col gap-2'>
      <BoardToolbar onCreate={dialog.create} />
      <Board
        columns={columns}
        notice={notice}
        onReload={reload}
        onLoadMore={loadMore}
        onDrop={drop}
        onOpen={dialog.open}
      />
      <SceneDialog
        view={dialog.view}
        feedback={dialog.feedback}
        onClose={dialog.close}
        onSubmit={dialog.submit}
      />
    </div>
  );
};
