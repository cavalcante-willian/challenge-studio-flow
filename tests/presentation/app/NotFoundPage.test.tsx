import { MemoryRouter } from 'react-router-dom';

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { NotFoundPage } from '@/presentation/app/NotFoundPage';
import { appCopy } from '@/presentation/app/appCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const renderPage = () =>
  render(
    <MemoryRouter>
      <NotFoundPage />
    </MemoryRouter>,
  );

describe('presentation · app · NotFoundPage', () => {
  it('tem um título que diz que a página não foi encontrada, e um só h1', () => {
    renderPage();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByRole('heading', { level: 1, name: appCopy.notFoundTitle })).toBeVisible();
  });

  it('explica o que houve', () => {
    renderPage();
    expect(screen.getByText(appCopy.notFoundHint)).toBeVisible();
  });

  it('tem o caminho de volta à lista de produções', () => {
    renderPage();
    expect(screen.getByRole('link', { name: appCopy.backToProductions })).toHaveAttribute(
      'href',
      '/',
    );
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderPage();
    await expectNoViolations(container);
  });
});
