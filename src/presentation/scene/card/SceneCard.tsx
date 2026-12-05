import { type ReactElement } from 'react';

import { type SceneCardProps } from '@/presentation/scene/card/SceneCardProps';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';
import { Card } from '@/presentation/ui/card/Card';
import { cn } from '@/presentation/ui/cn';

/**
 * O cartão de uma cena: o título, o episódio e, quando há, o local de gravação. O título é um `h3`,
 * abaixo do `h2` da coluna, e é um `<button>` que abre a cena, de modo que Enter e Espaço fazem o
 * que o clique faz. A área do botão cobre o cartão inteiro, para que tocar em qualquer ponto dele
 * abra a cena; a alça de arrastar fica por cima, no canto. O local que não foi dado não deixa
 * linha vazia. Uma cena com um movimento ainda não confirmado fica mais apagada e diz "Gravando…",
 * para a pessoa nunca confundir "arrastei" com "gravado".
 *
 * @param props - a cena, se ela está pendente e o pedido de abri-la
 * @returns o cartão
 */
export const SceneCard = ({ scene, pending, onOpen }: SceneCardProps): ReactElement => (
  <Card
    className={cn('relative cursor-pointer space-y-1 bg-background p-3 pr-12 hover:bg-muted', {
      'opacity-70': pending,
    })}
  >
    <h3 className='text-sm font-medium'>
      <button
        type='button'
        onClick={() => onOpen(scene.id)}
        className={cn(
          'text-left hover:underline focus-visible:outline-none motion-reduce:transition-none',
          'after:absolute after:inset-0 after:rounded-lg',
          'focus-visible:after:ring-2 focus-visible:after:ring-ring',
        )}
      >
        {scene.title}
      </button>
    </h3>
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
    {(pending ? [sceneCardCopy.pending] : []).map((text) => (
      <p key='pending' className='text-xs font-medium text-muted-foreground'>
        {text}
      </p>
    ))}
  </Card>
);
