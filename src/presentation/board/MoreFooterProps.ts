import { type MoreScenes } from '@/presentation/board/state/MoreScenes';

/** As props de um `MoreFooter`. */
export interface MoreFooterProps {
  /** O que a coluna oferece depois das cenas que já chegaram. */
  readonly more: MoreScenes;
  /** Chamado com a página que a coluna ofereceu, quando a pessoa pede mais. */
  readonly onLoadMore: (page: number) => void;
}
