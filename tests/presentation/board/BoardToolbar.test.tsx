import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { BoardToolbar } from '@/presentation/board/BoardToolbar';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · board · BoardToolbar', () => {
  it('tem um botão que diz o que faz: criar uma cena', () => {
    render(<BoardToolbar onCreate={vi.fn()} />);
    expect(screen.getByRole('button', { name: boardCopy.create })).toBeInTheDocument();
  });

  it('o clique pede para criar', async () => {
    const onCreate = vi.fn();
    render(<BoardToolbar onCreate={onCreate} />);
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.create }));
    expect(onCreate).toHaveBeenCalledTimes(1);
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<BoardToolbar onCreate={vi.fn()} />);
    await expectNoViolations(container);
  });
});
