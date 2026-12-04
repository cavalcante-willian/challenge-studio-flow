import { type ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';

import { StudioPage } from '@/presentation/app/StudioPage';
import { Layout } from '@/presentation/layout/Layout';

/**
 * As rotas da aplicação: a moldura da página, e dentro dela a página do estúdio, na raiz.
 *
 * @returns a rota da moldura, com a do estúdio dentro
 */
export const AppRoutes = (): ReactElement => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<StudioPage />} />
    </Route>
  </Routes>
);
