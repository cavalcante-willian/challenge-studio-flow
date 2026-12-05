import { type ReactElement } from 'react';
import { Link } from 'react-router-dom';

import { appCopy } from '@/presentation/app/appCopy';

/**
 * A página de quando o endereço não leva a lugar nenhum: o título, o que houve e o caminho de volta
 * à lista de produções. É também a resposta a um endereço de produção com identificador inválido.
 *
 * @returns o título, a explicação e o link de volta
 */
export const NotFoundPage = (): ReactElement => (
  <div className='space-y-4'>
    <h1 className='text-2xl font-semibold'>{appCopy.notFoundTitle}</h1>
    <p className='text-sm text-muted-foreground'>{appCopy.notFoundHint}</p>
    <Link to='/' className='text-sm underline'>
      {appCopy.backToProductions}
    </Link>
  </div>
);
