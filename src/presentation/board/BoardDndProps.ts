import { type ReactNode } from 'react';

import { type ColumnView } from '@/presentation/board/ColumnView';

/** As props de um `BoardDnd`. */
export interface BoardDndProps {
  /** As colunas como a tela as mostra, de onde saem os nomes que o leitor de tela lê. */
  readonly columns: readonly ColumnView[];
  /** Chamado com a cena e o alvo quando a pessoa solta uma cena sobre um alvo. */
  readonly onDrop: (activeId: string, overId: string) => void;
  /** As colunas, onde estão as cenas arrastáveis e os alvos de soltura. */
  readonly children: ReactNode;
}
