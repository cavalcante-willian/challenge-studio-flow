import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { Header } from '@/presentation/layout/Header';
import { layoutCopy } from '@/presentation/layout/layoutCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · layout · Header', () => {
  it('é o marco banner, com o nome do produto', () => {
    render(<Header />);
    expect(screen.getByRole('banner')).toHaveTextContent(layoutCopy.brand);
  });

  it('o nome do produto não é um título: o h1 da página é do conteúdo', () => {
    render(<Header />);
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<Header />);
    await expectNoViolations(container);
  });
});
