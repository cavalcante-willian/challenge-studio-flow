import { type ReactElement } from 'react';

import { type BoardToolbarProps } from '@/presentation/board/BoardToolbarProps';
import { boardCopy } from '@/presentation/board/boardCopy';
import { Button } from '@/presentation/ui/button/Button';

/**
 * A barra acima do quadro, com o botão que pede para criar uma cena. O botão diz o que faz, e não
 * "OK" nem só "Criar".
 *
 * @param props - o pedido de criar
 * @returns a barra
 */
export const BoardToolbar = ({ onCreate }: BoardToolbarProps): ReactElement => (
  <div className='flex justify-end'>
    <Button onClick={onCreate}>{boardCopy.create}</Button>
  </div>
);
