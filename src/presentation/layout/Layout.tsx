import { type ReactElement } from 'react';
import { Outlet } from 'react-router-dom';

import { Header } from '@/presentation/layout/Header';
import { Sidebar } from '@/presentation/layout/Sidebar';

/**
 * A moldura das páginas: o cabeçalho, a navegação lateral e a área principal, onde a rota atual
 * aparece. Todo conteúdo fica dentro de um marco (`header`, `nav` ou `main`).
 *
 * @returns a moldura, com a rota filha em `<main>`
 */
export const Layout = (): ReactElement => (
  <div className='flex h-screen flex-col'>
    <Header />
    <div className='flex flex-1 overflow-hidden'>
      <Sidebar />
      <main className='relative flex-1 overflow-hidden p-4 md:p-6'>
        <Outlet />
      </main>
    </div>
  </div>
);
