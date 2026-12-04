import { type ReactElement, useId } from 'react';

import { BoardColumn } from '@/presentation/board/BoardColumn';
import { BoardDnd } from '@/presentation/board/BoardDnd';
import { type BoardProps } from '@/presentation/board/BoardProps';
import { boardCopy } from '@/presentation/board/boardCopy';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';

/**
 * O quadro: o aviso da última gravação que falhou, se houver, e uma região com nome e uma coluna
 * por etapa, lado a lado, em que se arrastam as cenas. Quem rola na horizontal é o quadro, e não a
 * página, e cada coluna rola o conteúdo dela na vertical. Só renderiza o que recebe.
 *
 * @param props - as colunas, o aviso e os pedidos que a pessoa pode fazer, inclusive abrir uma cena
 * @returns o aviso e a região do quadro
 */
export const Board = ({
  columns,
  notice,
  onReload,
  onLoadMore,
  onDrop,
  onOpen,
}: BoardProps): ReactElement => (
  <div className='flex min-h-0 flex-1 flex-col gap-2'>
    <ErrorMessages ids={[useId()]} messages={notice} />
    <BoardDnd columns={columns} onDrop={onDrop}>
      <section aria-label={boardCopy.board} className='flex flex-1 gap-4 overflow-x-auto'>
        {columns.map((column) => (
          <BoardColumn
            key={column.step}
            column={column}
            onReload={onReload}
            onLoadMore={onLoadMore}
            onOpen={onOpen}
          />
        ))}
      </section>
    </BoardDnd>
  </div>
);
