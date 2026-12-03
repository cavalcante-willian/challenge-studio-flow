import { type PageActions } from '@/presentation/board/state/PageActions';

/** As ações da página seguinte de uma coluna: o "carregar mais". */
export const nextPageActions: PageActions = {
  requested: (step) => ({ kind: 'nextPageRequested', step }),
  loaded: (step, scenes, total) => ({ kind: 'nextPageLoaded', step, scenes, total }),
  failed: (step, message) => ({ kind: 'nextPageFailed', step, message }),
};
