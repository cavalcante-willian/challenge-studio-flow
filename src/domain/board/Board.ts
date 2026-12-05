import { type Column } from '@/domain/board/Column';
import { type StepId } from '@/domain/step/StepId';

/**
 * O quadro: uma coluna para cada etapa do fluxo da produção, cada uma com as cenas que foram
 * carregadas, já na ordem dela. Cada etapa tem a sua coluna, mesmo vazia. A ordem das colunas na
 * tela é a das etapas da produção, e não a das chaves: para ler uma coluna, `columnOf`.
 */
export type Board = Readonly<Record<StepId, Column>>;
