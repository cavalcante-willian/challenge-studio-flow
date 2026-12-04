import { type OperationId } from '@/domain/board/state/OperationId';
import { type PendingMove } from '@/domain/board/state/PendingMove';
import { type TotalCount } from '@/domain/page/TotalCount';
import { type Scene } from '@/domain/scene/Scene';
import { type StepId } from '@/domain/step/StepId';

/**
 * O que pode acontecer ao quadro por causa de um carregamento. Cada ação diz o que aconteceu, e o
 * reducer decide o que muda, por uma tabela. `firstPage` é a carga da coluna, e a recarga depois de
 * uma falha; `nextPage` é o "carregar mais". `move` é o movimento de uma cena, que a tela mostra
 * antes da confirmação: pediu, o servidor confirmou, ou a gravação falhou. `sceneSaved` é uma cena
 * que o servidor confirmou depois de criada ou editada, que a tela só mostra depois disso.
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
  | { readonly kind: 'nextPageFailed'; readonly step: StepId; readonly message: string }
  | { readonly kind: 'moveRequested'; readonly move: PendingMove }
  | { readonly kind: 'moveSucceeded'; readonly id: OperationId; readonly scene: Scene }
  | { readonly kind: 'moveRefused'; readonly id: OperationId; readonly message: string }
  | { readonly kind: 'sceneSaved'; readonly scene: Scene };
