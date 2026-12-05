import { type ReactElement } from 'react';
import { NavLink } from 'react-router-dom';

import { layoutCopy } from '@/presentation/layout/layoutCopy';
import { mainNavigation } from '@/presentation/layout/mainNavigation';
import { sidebarLinkClass } from '@/presentation/layout/sidebarLinkClass';

/**
 * A navegação lateral. Estreita, mostra só os ícones, e o texto de cada link segue como o nome
 * acessível; a partir da largura média, mostra também o texto. O link da página atual traz
 * `aria-current="page"`.
 *
 * @returns o `<nav>`
 */
export const Sidebar = (): ReactElement => (
  <nav
    aria-label={layoutCopy.navigationLabel}
    className='w-14 shrink-0 space-y-1 border-r border-border bg-background px-2 py-4 2xl:w-56'
  >
    {mainNavigation.map(({ label, to, icon: Icon }) => (
      <NavLink key={to} to={to} className={sidebarLinkClass}>
        <Icon aria-hidden='true' className='size-5 shrink-0' />
        <span className='sr-only 2xl:not-sr-only'>{label}</span>
      </NavLink>
    ))}
  </nav>
);
