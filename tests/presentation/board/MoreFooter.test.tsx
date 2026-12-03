import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { MoreFooter } from '@/presentation/board/MoreFooter';
import { boardCopy } from '@/presentation/board/boardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

describe('presentation · board · MoreFooter', () => {
  it('sem mais nada a oferecer, não mostra nada', () => {
    const { container } = render(<MoreFooter more={{ kind: 'none' }} onLoadMore={vi.fn()} />);
    expect(container).toBeEmptyDOMElement();
  });

  it('com uma página a oferecer, mostra "Carregar mais", que pede a página dada', async () => {
    const onLoadMore = vi.fn();
    render(<MoreFooter more={{ kind: 'available', page: 3 }} onLoadMore={onLoadMore} />);
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.loadMore }));
    expect(onLoadMore).toHaveBeenCalledWith(3);
  });

  it('esperando a página, avisa por texto, como status, e não oferece o botão', () => {
    render(<MoreFooter more={{ kind: 'loading' }} onLoadMore={vi.fn()} />);
    expect(screen.getByRole('status')).toHaveTextContent(boardCopy.loadingMore);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('com a página que falhou, mostra a mensagem e pede a mesma página de novo', async () => {
    const onLoadMore = vi.fn();
    render(
      <MoreFooter
        more={{ kind: 'failed', page: 2, message: 'Sem conexão.' }}
        onLoadMore={onLoadMore}
      />,
    );
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.');
    await userEvent.setup().click(screen.getByRole('button', { name: boardCopy.retry }));
    expect(onLoadMore).toHaveBeenCalledWith(2);
  });

  it('não tem violação de acessibilidade em nenhum dos estados', async () => {
    const { container } = render(
      <MoreFooter more={{ kind: 'failed', page: 2, message: 'x' }} onLoadMore={vi.fn()} />,
    );
    await expectNoViolations(container);
  });
});
