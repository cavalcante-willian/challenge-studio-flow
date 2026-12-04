import { type ReactElement } from 'react';

import { Board } from '@/presentation/board/Board';
import { useBoard } from '@/presentation/board/useBoard';

/**
 * A tela do quadro: liga o hook, que carrega as cenas e grava os movimentos, ao componente, que só
 * as mostra.
 *
 * @returns o quadro
 */
export const BoardScreen = (): ReactElement => {
  const { columns, notice, reload, loadMore, drop } = useBoard();
  return (
    <Board
      columns={columns}
      notice={notice}
      onReload={reload}
      onLoadMore={loadMore}
      onDrop={drop}
    />
  );
};
