import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { type TotalCount } from '@/domain/page/TotalCount';

/**
 * Se ainda há uma página a pedir: as páginas já carregadas, de `DEFAULT_PAGE_SIZE` itens cada uma,
 * não cobrem o total que o servidor disse ter.
 *
 * @param pagesLoaded - quantas páginas já chegaram
 * @param total - o total de itens da coluna, como o servidor o contou
 */
export const hasMorePages = (pagesLoaded: number, total: TotalCount): boolean =>
  pagesLoaded * DEFAULT_PAGE_SIZE < total;
