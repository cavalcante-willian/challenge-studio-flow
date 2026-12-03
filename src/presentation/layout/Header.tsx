import { type ReactElement } from 'react';

import { layoutCopy } from '@/presentation/layout/layoutCopy';

/**
 * O cabeçalho da página, com o nome do produto. O `<h1>` da página é do conteúdo, e por isso o
 * nome aqui não é um título.
 *
 * @returns o `<header>`
 */
export const Header = (): ReactElement => (
  <header className='sticky top-0 z-40 border-b border-border bg-background px-6 py-4'>
    <p className='text-xl font-semibold text-foreground'>{layoutCopy.brand}</p>
  </header>
);
