import { type ReactElement } from 'react';

import { type SceneCardProps } from '@/presentation/scene/card/SceneCardProps';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';
import { Card } from '@/presentation/ui/card/Card';

/**
 * O cartão de uma cena: o título, o episódio e, quando há, o local de gravação. Só mostra, e não
 * abre nada: o título é um `h3`, abaixo do `h2` da coluna, e o local que não foi dado não deixa
 * linha vazia.
 *
 * @param props - a cena
 * @returns o cartão
 */
export const SceneCard = ({ scene }: SceneCardProps): ReactElement => (
  <Card className='space-y-1 bg-background p-3'>
    <h3 className='text-sm font-medium'>{scene.title}</h3>
    <p className='text-xs text-muted-foreground'>
      {sceneCardCopy.episode} {scene.episode}
    </p>
    {[scene.recordLocation]
      .filter((location) => location !== '')
      .map((location) => (
        <p key='location' className='text-xs text-muted-foreground'>
          {sceneCardCopy.location}: {location}
        </p>
      ))}
  </Card>
);
