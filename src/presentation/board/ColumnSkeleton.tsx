import { type ReactElement } from 'react';

import { boardCopy } from '@/presentation/board/boardCopy';

/**
 * O que a coluna mostra enquanto espera a primeira página: três cartões do tamanho dos de verdade,
 * para a página não pular quando eles chegam, e um aviso que o leitor de tela anuncia uma vez. O
 * movimento respeita `motion-reduce`.
 *
 * @returns o esqueleto
 */
export const ColumnSkeleton = (): ReactElement => (
  <div role='status' className='space-y-2'>
    <span className='sr-only'>{boardCopy.loadingColumn}</span>
    {['first', 'second', 'third'].map((row) => (
      <div
        key={row}
        aria-hidden='true'
        className='h-16 animate-pulse rounded-lg bg-muted motion-reduce:animate-none'
      />
    ))}
  </div>
);
