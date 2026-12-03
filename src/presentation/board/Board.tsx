import { type ReactElement } from 'react';

import { BoardColumn } from '@/presentation/board/BoardColumn';
import { type BoardProps } from '@/presentation/board/BoardProps';
import { boardCopy } from '@/presentation/board/boardCopy';

/**
 * O quadro: uma região com nome e uma coluna por etapa, lado a lado. Quem rola na horizontal é o
 * quadro, e não a página, e cada coluna rola o conteúdo dela na vertical. Só renderiza o que
 * recebe.
 *
 * @param props - as colunas e os pedidos que a pessoa pode fazer a elas
 * @returns a região do quadro
 */
export const Board = ({ columns, onReload, onLoadMore }: BoardProps): ReactElement => (
  <section aria-label={boardCopy.board} className='flex h-full gap-4 overflow-x-auto'>
    {columns.map((column) => (
      <BoardColumn key={column.step} column={column} onReload={onReload} onLoadMore={onLoadMore} />
    ))}
  </section>
);
