import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { ColumnDropZone } from '@/presentation/board/ColumnDropZone';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · board · ColumnDropZone', () => {
  it('mostra o conteúdo da coluna', () => {
    render(
      <ColumnDropZone step={2}>
        <p>Conteúdo</p>
      </ColumnDropZone>,
    );
    expect(screen.getByText('Conteúdo')).toBeInTheDocument();
  });

  it('sem uma cena sobre ela, não destaca a borda', () => {
    render(
      <ColumnDropZone step={2}>
        <p>Conteúdo</p>
      </ColumnDropZone>,
    );
    expect(screen.getByText('Conteúdo').parentElement).not.toHaveClass('border-primary');
  });

  it('rola o conteúdo na vertical', () => {
    render(
      <ColumnDropZone step={2}>
        <p>Conteúdo</p>
      </ColumnDropZone>,
    );
    expect(screen.getByText('Conteúdo').parentElement).toHaveClass('overflow-y-auto');
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(
      <ColumnDropZone step={2}>
        <p>Conteúdo</p>
      </ColumnDropZone>,
    );
    await expectNoViolations(container);
  });
});
