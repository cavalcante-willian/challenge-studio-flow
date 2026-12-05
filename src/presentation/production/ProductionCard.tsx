import { type ReactElement } from 'react';
import { Link } from 'react-router-dom';

import { type ProductionCardProps } from '@/presentation/production/ProductionCardProps';
import { productionPathOf } from '@/presentation/production/productionPathOf';
import { sceneTotalLabelOf } from '@/presentation/production/sceneTotalLabelOf';
import { useSceneTotal } from '@/presentation/production/useSceneTotal';
import { Card } from '@/presentation/ui/card/Card';

/**
 * O cartão de uma produção na lista: o nome, a descrição e quantas cenas ela tem. O nome é um `h2`
 * que é um link para o quadro da produção, e a área do link cobre o cartão inteiro, para que tocar
 * em qualquer ponto dele abra a produção; Enter faz o que o clique faz. O total chega depois, por
 * uma contagem própria do cartão, e a falha dela não esconde o cartão.
 *
 * @param props - a produção
 * @returns o cartão
 */
export const ProductionCard = ({ production }: ProductionCardProps): ReactElement => (
  <Card className='relative space-y-2 hover:bg-muted'>
    <h2 className='text-lg font-semibold'>
      <Link
        to={productionPathOf(production.id)}
        className={
          'after:absolute after:inset-0 after:rounded-lg hover:underline ' +
          'focus-visible:outline-none focus-visible:after:ring-2 focus-visible:after:ring-ring'
        }
      >
        {production.name}
      </Link>
    </h2>
    <p className='text-sm text-muted-foreground'>{production.description}</p>
    <p className='text-xs font-medium text-muted-foreground'>
      {sceneTotalLabelOf(useSceneTotal(production.id))}
    </p>
  </Card>
);
