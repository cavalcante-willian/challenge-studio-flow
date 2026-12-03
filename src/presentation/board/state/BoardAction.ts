import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';

/**
 * O que pode acontecer ao quadro por causa de um carregamento. Cada ação diz o que aconteceu, e o
 * reducer decide o que muda, por uma tabela. `firstPage` é a carga da coluna, e a recarga depois de
 * uma falha; `nextPage` é o "carregar mais".
 */
export type BoardAction =
  | { readonly kind: 'firstPageRequested'; readonly step: StepId }
  | {
      readonly kind: 'firstPageLoaded';
      readonly step: StepId;
      readonly scenes: readonly Scene[];
      readonly total: TotalCount;
    }
  | { readonly kind: 'firstPageFailed'; readonly step: StepId; readonly message: string }
  | { readonly kind: 'nextPageRequested'; readonly step: StepId }
  | {
      readonly kind: 'nextPageLoaded';
      readonly step: StepId;
      readonly scenes: readonly Scene[];
      readonly total: TotalCount;
    }
  | { readonly kind: 'nextPageFailed'; readonly step: StepId; readonly message: string };
