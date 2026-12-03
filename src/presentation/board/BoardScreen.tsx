import { type ReactElement } from 'react';

import { Board } from '@/presentation/board/Board';
import { useBoard } from '@/presentation/board/useBoard';

/**
 * A tela do quadro: liga o hook, que carrega as cenas, ao componente, que só as mostra.
 *
 * @returns o quadro
 */
export const BoardScreen = (): ReactElement => {
  const { columns, reload, loadMore } = useBoard();
  return <Board columns={columns} onReload={reload} onLoadMore={loadMore} />;
};
