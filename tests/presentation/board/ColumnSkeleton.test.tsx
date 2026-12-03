import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ColumnSkeleton } from '@/presentation/board/ColumnSkeleton';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · board · ColumnSkeleton', () => {
  it('avisa por texto que está carregando, numa região de status', () => {
    render(<ColumnSkeleton />);
    expect(screen.getByRole('status')).toHaveTextContent(boardCopy.loadingColumn);
  });

  it('mostra três cartões de espaço, escondidos do leitor de tela', () => {
    const { container } = render(<ColumnSkeleton />);
    expect(container.querySelectorAll('[aria-hidden="true"]')).toHaveLength(3);
  });

  it('o movimento respeita motion-reduce', () => {
    const { container } = render(<ColumnSkeleton />);
    expect(container.querySelector('.animate-pulse')).toHaveClass('motion-reduce:animate-none');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<ColumnSkeleton />);
    await expectNoViolations(container);
  });
});
