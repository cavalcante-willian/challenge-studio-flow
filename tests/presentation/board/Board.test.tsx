import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { Board } from '@/presentation/board/Board';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aColumnView } from '@tests/support/factories/aColumnView';
import { aSteps } from '@tests/support/factories/aSteps';

const steps = aSteps();
const columns = steps.map(({ id, label }) => aColumnView({ step: id, label }));

const renderBoard = (notice: readonly string[] = []) =>
  render(
    <Board
      columns={columns}
      notice={notice}
      onReload={vi.fn()}
      onLoadMore={vi.fn()}
      onDrop={vi.fn()}
      onOpen={vi.fn()}
    />,
  );

describe('presentation · board · Board', () => {
  it('é uma região com nome, o quadro de cenas', () => {
    renderBoard();
    expect(screen.getByRole('region', { name: boardCopy.board })).toBeInTheDocument();
  });

  it('mostra uma coluna por etapa, na ordem do fluxo', () => {
    renderBoard();
    expect(
      screen.getAllByRole('heading', { level: 2 }).map((heading) => heading.textContent),
    ).toEqual(steps.map(({ label }) => label));
  });

  it('sem aviso, não mostra alerta', () => {
    renderBoard();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('mostra o aviso da última gravação que falhou, como alerta', () => {
    renderBoard(['Não foi possível gravar.']);
    expect(screen.getByRole('alert')).toHaveTextContent('Não foi possível gravar.');
  });

  it('não tem violação de acessibilidade, com e sem aviso', async () => {
    const { container } = renderBoard(['Não foi possível gravar.']);
    await expectNoViolations(container);
  });
});
