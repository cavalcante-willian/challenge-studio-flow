import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ProductionsFailure } from '@/presentation/production/ProductionsFailure';
import { productionCopy } from '@/presentation/production/productionCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · production · ProductionsFailure', () => {
  it('mostra a mensagem como alerta', () => {
    render(<ProductionsFailure message='Sem rede.' onRetry={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sem rede.');
  });

  it('o botão pede para tentar de novo', async () => {
    const onRetry = vi.fn();
    render(<ProductionsFailure message='Sem rede.' onRetry={onRetry} />);
    await userEvent.click(screen.getByRole('button', { name: productionCopy.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<ProductionsFailure message='Sem rede.' onRetry={vi.fn()} />);
    await expectNoViolations(container);
  });
});
