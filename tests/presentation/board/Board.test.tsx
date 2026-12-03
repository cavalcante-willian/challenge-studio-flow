import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { allStepIds } from '@/domain/step/allStepIds';
import { stepLabels } from '@/domain/step/stepLabels';
import { Board } from '@/presentation/board/Board';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aColumnView } from '@tests/support/factories/aColumnView';

const columns = allStepIds.map((step) => aColumnView({ step }));

describe('presentation · board · Board', () => {
  it('é uma região com nome, o quadro de cenas', () => {
    render(<Board columns={columns} onReload={vi.fn()} onLoadMore={vi.fn()} />);
    expect(screen.getByRole('region', { name: boardCopy.board })).toBeInTheDocument();
  });

  it('mostra uma coluna por etapa, na ordem do fluxo', () => {
    render(<Board columns={columns} onReload={vi.fn()} onLoadMore={vi.fn()} />);
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(allStepIds.map((step) => stepLabels[step]));
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(
      <Board columns={columns} onReload={vi.fn()} onLoadMore={vi.fn()} />,
    );
    await expectNoViolations(container);
  });
});
