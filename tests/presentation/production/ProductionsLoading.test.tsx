import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ProductionsLoading } from '@/presentation/production/ProductionsLoading';
import { productionCopy } from '@/presentation/production/productionCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · production · ProductionsLoading', () => {
  it('avisa que carrega, como `status`, para o leitor de tela anunciar', () => {
    render(<ProductionsLoading />);
    expect(screen.getByRole('status')).toHaveTextContent(productionCopy.loading);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<ProductionsLoading />);
    await expectNoViolations(container);
  });
});
