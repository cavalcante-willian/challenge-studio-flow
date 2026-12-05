import { type ReactNode } from 'react';

import { type ProductionId } from '@/domain/production/id/ProductionId';

/** As props de um `BoardScreen`. */
export interface BoardScreenProps {
  /** A produção do quadro: só as cenas dela aparecem, e as cenas criadas aqui pertencem a ela. */
  readonly productionId: ProductionId;
  /** O que a página põe na linha de cima, antes do botão de criar: o título e a volta. */
  readonly children?: ReactNode;
}
