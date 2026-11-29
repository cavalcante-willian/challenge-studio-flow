import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ProductionProvider } from '@/contexts/production';
import Studio from '@/pages/Studio';
import { type Scene } from '@/reducers/scenes';

import { jsonResponse, mockFetch } from './helpers';

const production = { id: '1', name: 'Renascer', description: 'desc' };

const notFound = () => jsonResponse({}, 404);

export const mockApi = (scenes: Scene[] | 'error') => {
  const routes: Record<string, () => Response> = {
    '/productions': () => jsonResponse([production]),
    '/scenes': () => (scenes === 'error' ? jsonResponse({}, 500) : jsonResponse(scenes)),
  };
  return mockFetch((url) => Promise.resolve((routes[new URL(url).pathname] ?? notFound)()));
};

export const renderStudio = async () => {
  render(
    <ProductionProvider>
      <Studio />
    </ProductionProvider>,
  );
  await userEvent.click(await screen.findByText('Ir para produção'));
};
