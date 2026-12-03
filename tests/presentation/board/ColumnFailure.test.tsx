import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ColumnFailure } from '@/presentation/board/ColumnFailure';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · board · ColumnFailure', () => {
  it('mostra a mensagem do erro como um alerta', () => {
    render(<ColumnFailure message='Sem conexão com o servidor.' onRetry={vi.fn()} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão com o servidor.');
  });

  it('pede para tentar de novo, pelo botão com nome', async () => {
    const onRetry = vi.fn();
    render(<ColumnFailure message='x' onRetry={onRetry} />);
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.retry }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<ColumnFailure message='x' onRetry={vi.fn()} />);
    await expectNoViolations(container);
  });
});
