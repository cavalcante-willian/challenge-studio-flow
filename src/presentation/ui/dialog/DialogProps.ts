import { type ReactNode } from 'react';

/** As props de um `Dialog`. */
export interface DialogProps {
  /** Se o diálogo está aberto. Fechado, nada dele fica na página. */
  readonly open: boolean;
  /** O título, que também é o nome acessível do diálogo. */
  readonly title: string;
  /** Chamado quando a pessoa pede para fechar: Esc, clique fora ou o botão "Fechar". */
  readonly onClose: () => void;
  /** O conteúdo do diálogo, abaixo do título. */
  readonly children: ReactNode;
}
