import { type TotalCount } from '@/domain/page/TotalCount';
import { hasMorePages } from '@/domain/page/rule/hasMorePages';
import { type ReadyColumnLoad } from '@/presentation/board/state/ReadyColumnLoad';

/**
 * O carregamento de uma coluna depois que `pages` páginas chegaram: oferece a próxima página
 * enquanto o total do servidor não está coberto, e nada depois disso.
 *
 * @param pages - quantas páginas já chegaram
 * @param total - o total da coluna, como o servidor o contou
 */
export const readyLoad = (pages: number, total: TotalCount): ReadyColumnLoad => ({
  kind: 'ready',
  pages,
  total,
  more: hasMorePages(pages, total) ? { kind: 'available', page: pages + 1 } : { kind: 'none' },
});
