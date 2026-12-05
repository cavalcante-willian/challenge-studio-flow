import { type ReactElement, useId } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { stepLabels } from '@/domain/step/stepLabels';
import { type BoardColumnProps } from '@/presentation/board/BoardColumnProps';
import { ColumnDropZone } from '@/presentation/board/ColumnDropZone';
import { ColumnFailure } from '@/presentation/board/ColumnFailure';
import { ColumnScenes } from '@/presentation/board/ColumnScenes';
import { ColumnSkeleton } from '@/presentation/board/ColumnSkeleton';
import { boardCopy } from '@/presentation/board/boardCopy';
import { totalsOf } from '@/presentation/board/totalsOf';
import { cn } from '@/presentation/ui/cn';

/**
 * Uma coluna do quadro, sem estado próprio: tudo o que mostra vem da `column`. O conteúdo sai de
 * uma tabela sobre o carregamento (esqueleto, falha ou cenas), o título é o nome da etapa, e o
 * total só aparece quando o servidor o contou. `aria-busy` marca a espera da primeira página.
 *
 * @param props - a coluna e os pedidos que a pessoa pode fazer a ela, inclusive abrir uma cena
 * @returns a região da coluna
 */
export const BoardColumn = ({
  column,
  onReload,
  onLoadMore,
  onOpen,
}: BoardColumnProps): ReactElement => {
  const headingId = useId();
  return (
    <section
      aria-labelledby={headingId}
      aria-busy={column.load.kind === 'loading'}
      className={cn(
        'flex h-full min-w-56 flex-1 flex-col rounded-lg border border-border',
        'bg-secondary text-secondary-foreground',
      )}
    >
      <div className='flex items-center justify-between border-b border-border px-4 py-3'>
        <h2 id={headingId} className='font-semibold'>
          {stepLabels[column.step]}
        </h2>
        {totalsOf(column.load).map((total) => (
          <span
            key='total'
            className='rounded-full bg-muted px-2 py-0.5 text-xs font-semibold text-foreground'
          >
            <span className='sr-only'>{boardCopy.total} </span>
            {total}
          </span>
        ))}
      </div>
      <ColumnDropZone step={column.step}>
        {matchKind(column.load, {
          idle: () => <ColumnSkeleton />,
          loading: () => <ColumnSkeleton />,
          failure: ({ message }) => (
            <ColumnFailure message={message} onRetry={() => onReload(column.step)} />
          ),
          ready: ({ more }) => (
            <ColumnScenes
              scenes={column.scenes}
              pendingSceneIds={column.pendingSceneIds}
              more={more}
              onLoadMore={(page) => onLoadMore(column.step, page)}
              onOpen={onOpen}
            />
          ),
        })}
      </ColumnDropZone>
    </section>
  );
};
