import { RouterProvider, createMemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Layout } from '@/presentation/layout/Layout';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const renderLayout = () => {
  const router = createMemoryRouter([
    { element: <Layout />, children: [{ path: '/', element: <h1>Renascer</h1> }] },
  ]);
  return render(<RouterProvider router={router} />);
};

describe('presentation · layout · Layout', () => {
  it('tem os três marcos: o cabeçalho, a navegação e a área principal', () => {
    renderLayout();
    expect(screen.getByRole('banner')).toBeInTheDocument();
    expect(screen.getByRole('navigation')).toBeInTheDocument();
    expect(screen.getByRole('main')).toBeInTheDocument();
  });

  it('mostra a rota atual dentro da área principal', () => {
    renderLayout();
    expect(screen.getByRole('main')).toContainElement(
      screen.getByRole('heading', { level: 1, name: 'Renascer' }),
    );
  });

  it('a página tem um único h1', () => {
    renderLayout();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderLayout();
    await expectNoViolations(container);
  });
});
