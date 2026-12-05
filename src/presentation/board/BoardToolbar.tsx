import { type ReactElement } from 'react';

import { type BoardToolbarProps } from '@/presentation/board/BoardToolbarProps';
import { boardCopy } from '@/presentation/board/boardCopy';
import { Button } from '@/presentation/ui/button/Button';

/**
 * O botão acima do quadro que pede para criar uma cena. Ele diz o que faz, e não "OK" nem só
 * "Criar". Não tem barra própria: fica na mesma linha do título da página.
 *
 * @param props - o pedido de criar
 * @returns o botão
 */
export const BoardToolbar = ({ onCreate }: BoardToolbarProps): ReactElement => (
  <Button onClick={onCreate}>{boardCopy.create}</Button>
);
