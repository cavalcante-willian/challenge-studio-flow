import { type ReactElement, useId } from 'react';

import { matchKind } from '@/domain/match/matchKind';
import { type MoreFooterProps } from '@/presentation/board/MoreFooterProps';
import { boardCopy } from '@/presentation/board/boardCopy';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { Button } from '@/presentation/ui/button/Button';

/**
 * O que fica abaixo das cenas de uma coluna, por uma tabela sobre o que ela oferece: nada, o botão
 * "Carregar mais", a espera da página, ou a falha dela com o botão de tentar de novo. A falha não
 * esconde as cenas que já chegaram.
 *
 * @param props - o que a coluna oferece e o pedido de mais
 * @returns o rodapé
 */
export const MoreFooter = ({ more, onLoadMore }: MoreFooterProps): ReactElement => {
  const errorId = useId();
  return matchKind(more, {
    none: () => <></>,
    available: ({ page }) => (
      <Button variant='outline' className='w-full' onClick={() => onLoadMore(page)}>
        {boardCopy.loadMore}
      </Button>
    ),
    loading: () => (
      <p role='status' className='text-center text-sm text-muted-foreground'>
        {boardCopy.loadingMore}
      </p>
    ),
    failed: ({ page, message }) => (
      <div className='space-y-2'>
        <ErrorMessages ids={[errorId]} messages={[message]} />
        <Button variant='outline' className='w-full' onClick={() => onLoadMore(page)}>
          {boardCopy.retry}
        </Button>
      </div>
    ),
  });
};
