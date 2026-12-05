import { type ReactNode } from 'react';

import { type Production } from '@/domain/production/Production';

/** As props de um `BoardScreen`. */
export interface BoardScreenProps {
  /**
   * A produção do quadro: só as cenas dela aparecem, uma coluna para cada etapa do fluxo dela, e as
   * cenas criadas aqui pertencem a ela.
   */
  readonly production: Production;
  /** O que a página põe na linha de cima, antes do botão de criar: o título e a volta. */
  readonly children?: ReactNode;
}
