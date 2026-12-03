import { type Column } from '@/domain/board/Column';
import { type StepId } from '@/domain/step/StepId';

/**
 * O quadro: uma coluna para cada etapa do fluxo, cada uma com as cenas que foram carregadas, já
 * na ordem dela. Toda etapa tem a sua coluna, mesmo vazia, e por isso não há coluna que falte.
 */
export type Board = Readonly<Record<StepId, Column>>;
