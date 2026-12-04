import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { stepLabels } from '@/domain/step/stepLabels';
import { BoardColumn } from '@/presentation/board/BoardColumn';
import { type ColumnView } from '@/presentation/board/ColumnView';
import { boardCopy } from '@/presentation/board/boardCopy';
import { readyLoad } from '@/presentation/board/state/readyLoad';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aColumnView } from '@tests/support/factories/aColumnView';
import { aTotalCount } from '@tests/support/factories/aTotalCount';

const renderColumn = (
  column: ColumnView,
  handlers = { onReload: vi.fn(), onLoadMore: vi.fn(), onOpen: vi.fn() },
) => render(<BoardColumn column={column} {...handlers} />);

describe('presentation · board · BoardColumn', () => {
  it('é uma região nomeada pelo nome da etapa, um h2', () => {
    renderColumn(aColumnView({ step: 3 }));
    expect(screen.getByRole('region', { name: stepLabels[3] })).toBeInTheDocument();
    expect(screen.getByRole('heading', { level: 2, name: stepLabels[3] })).toBeInTheDocument();
  });

  it.each(['idle', 'loading'] as const)(
    'na espera (%s), mostra o esqueleto e marca a região como ocupada só quando pediu',
    (kind) => {
      renderColumn(aColumnView({ load: { kind } }));
      expect(screen.getByRole('status')).toHaveTextContent(boardCopy.loadingColumn);
      expect(screen.getByRole('region')).toHaveAttribute('aria-busy', String(kind === 'loading'));
    },
  );

  it('na falha, mostra a mensagem e pede a recarga da etapa da coluna', async () => {
    const onReload = vi.fn();
    renderColumn(aColumnView({ step: 4, load: { kind: 'failure', message: 'Sem conexão.' } }), {
      onReload,
      onLoadMore: vi.fn(),
      onOpen: vi.fn(),
    });
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.');
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.retry }));
    expect(onReload).toHaveBeenCalledWith(4);
  });

  it('pronta, mostra as cenas e o total que o servidor contou, que é lido com o rótulo', () => {
    renderColumn(
      aColumnView({
        scenes: aColumnOf(1, [['a', 1024]]).scenes,
        load: readyLoad(1, aTotalCount(7)),
      }),
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(1);
    expect(screen.getByText(boardCopy.total, { exact: false }).parentElement).toHaveTextContent(
      '7',
    );
  });

  it('pronta e vazia, diz que a etapa está vazia, com o total zero', () => {
    renderColumn(aColumnView({ load: readyLoad(1, aTotalCount(0)) }));
    expect(screen.getByText(boardCopy.emptyColumn)).toBeInTheDocument();
  });

  it('o "carregar mais" pede a etapa da coluna e a página que ela ofereceu', async () => {
    const onLoadMore = vi.fn();
    renderColumn(aColumnView({ step: 2, load: readyLoad(1, aTotalCount(45)) }), {
      onReload: vi.fn(),
      onLoadMore,
      onOpen: vi.fn(),
    });
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.loadMore }));
    expect(onLoadMore).toHaveBeenCalledWith(2, 2);
  });

  it('antes da primeira página, não mostra total, e não inventa um', () => {
    renderColumn(aColumnView({ load: { kind: 'loading' } }));
    expect(screen.queryByText(boardCopy.total, { exact: false })).not.toBeInTheDocument();
  });

  it('não tem violação de acessibilidade pronta, com cenas', async () => {
    const { container } = renderColumn(
      aColumnView({
        scenes: aColumnOf(1, [['a', 1024]]).scenes,
        load: readyLoad(1, aTotalCount(45)),
      }),
    );
    await expectNoViolations(container);
  });
});
