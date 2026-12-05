import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Sidebar } from '@/presentation/layout/Sidebar';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const renderAt = (path: string) =>
  render(
    <MemoryRouter initialEntries={[path]}>
      <Sidebar />
    </MemoryRouter>,
  );

describe('presentation · layout · Sidebar', () => {
  it('é a navegação principal, com nome', () => {
    renderAt('/');
    expect(
      screen.getByRole('navigation', { name: layoutCopy.navigationLabel }),
    ).toBeInTheDocument();
  });

  it('tem um link para o estúdio, com o texto como nome acessível', () => {
    renderAt('/');
    expect(screen.getByRole('link', { name: layoutCopy.productions })).toHaveAttribute('href', '/');
  });

  it('o link da página atual diz aria-current=page, e ganha o destaque', () => {
    renderAt('/');
    const link = screen.getByRole('link', { name: layoutCopy.productions });
    expect(link).toHaveAttribute('aria-current', 'page');
    expect(link).toHaveClass('bg-primary');
  });

  it('em outra página, o link não é o atual e não tem o destaque', () => {
    renderAt('/outra');
    const link = screen.getByRole('link', { name: layoutCopy.productions });
    expect(link).not.toHaveAttribute('aria-current');
    expect(link).not.toHaveClass('bg-primary');
  });

  it('o ícone é decorativo, e o texto sai da vista só quando a tela é estreita', () => {
    renderAt('/');
    const link = screen.getByRole('link', { name: layoutCopy.productions });
    expect(link.querySelector('svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.getByText(layoutCopy.productions)).toHaveClass('sr-only', '2xl:not-sr-only');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderAt('/');
    await expectNoViolations(container);
  });
});
