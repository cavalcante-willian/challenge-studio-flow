import { type ReactElement } from 'react';
import { Route, Routes } from 'react-router-dom';

import { NotFoundPage } from '@/presentation/app/NotFoundPage';
import { ProductionPage } from '@/presentation/app/ProductionPage';
import { ProductionsPage } from '@/presentation/app/ProductionsPage';
import { Layout } from '@/presentation/layout/Layout';

/**
 * As rotas da aplicação: a moldura da página, e dentro dela a lista de produções na raiz, o quadro
 * de uma produção em `/producoes/:productionId` e a página de "não encontrada" para o resto.
 *
 * @returns a rota da moldura, com as páginas dentro
 */
export const AppRoutes = (): ReactElement => (
  <Routes>
    <Route element={<Layout />}>
      <Route index element={<ProductionsPage />} />
      <Route path='producoes/:productionId' element={<ProductionPage />} />
      <Route path='*' element={<NotFoundPage />} />
    </Route>
  </Routes>
);
