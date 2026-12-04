import { type ReactElement } from 'react';
import { BrowserRouter } from 'react-router-dom';

import { AppRoutes } from '@/presentation/app/AppRoutes';

/**
 * O componente raiz da interface: o roteador do navegador e as rotas. Os casos de uso e o limite de
 * erro ficam acima dele, e é a composição que os põe.
 *
 * @returns o roteador, com as rotas dentro
 */
export const App = (): ReactElement => (
  <BrowserRouter>
    <AppRoutes />
  </BrowserRouter>
);
