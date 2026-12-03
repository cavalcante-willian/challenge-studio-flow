import { useState } from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Dialog } from '@/presentation/ui/dialog/Dialog';
import { dialogCopy } from '@/presentation/ui/dialog/dialogCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';

const setup = (open = true) => {
  const onClose = vi.fn();
  const view = render(
    <Dialog open={open} title='Detalhes da cena' onClose={onClose}>
      <p>Conteúdo</p>
    </Dialog>,
  );
  return { onClose, ...view };
};

const Harness = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <button type='button' onClick={() => setOpen(true)}>
        Abrir
      </button>
      <Dialog open={open} title='Detalhes da cena' onClose={() => setOpen(false)}>
        <p>Conteúdo</p>
      </Dialog>
    </>
  );
};

describe('presentation · ui · dialog · Dialog', () => {
  it('fechado, não deixa nada na página', () => {
    setup(false);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.queryByText('Conteúdo')).not.toBeInTheDocument();
  });

  it('aberto, é um diálogo modal, nomeado pelo título', () => {
    setup();
    const dialog = screen.getByRole('dialog', { name: 'Detalhes da cena' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
  });

  it('o título é um h2, para a página manter o h1 e os níveis descerem de um em um', () => {
    setup();
    expect(screen.getByRole('heading', { level: 2, name: 'Detalhes da cena' })).toBeInTheDocument();
  });

  it('mostra o conteúdo abaixo do título', () => {
    setup();
    expect(screen.getByText('Conteúdo')).toBeInTheDocument();
  });

  it('o botão de fechar tem nome e pede para fechar', async () => {
    const { onClose } = setup();
    await userEvent.setup().click(screen.getByRole('button', { name: dialogCopy.close }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('o Esc pede para fechar', async () => {
    const { onClose } = setup();
    await userEvent.setup().keyboard('{Escape}');
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('o foco vai para dentro do diálogo ao abrir', async () => {
    setup();
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
  });

  it('fechar devolve o foco a quem abriu', async () => {
    const user = userEvent.setup();
    render(<Harness />);
    await user.click(screen.getByRole('button', { name: 'Abrir' }));
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('button', { name: 'Abrir' })).toHaveFocus());
  });

  it('não tem violação de acessibilidade aberto, com o foco já dentro', async () => {
    const { baseElement } = setup();
    const dialog = screen.getByRole('dialog');
    await waitFor(() => expect(dialog.contains(document.activeElement)).toBe(true));
    await expectNoViolations(baseElement);
  });
});
