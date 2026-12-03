import { type PageActions } from '@/presentation/board/state/PageActions';

/** As ações da primeira página de uma coluna: a carga e a recarga depois de uma falha. */
export const firstPageActions: PageActions = {
  requested: (step) => ({ kind: 'firstPageRequested', step }),
  loaded: (step, scenes, total) => ({ kind: 'firstPageLoaded', step, scenes, total }),
  failed: (step, message) => ({ kind: 'firstPageFailed', step, message }),
};
