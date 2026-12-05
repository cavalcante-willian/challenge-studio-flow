import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { BoardDnd } from '@/presentation/board/BoardDnd';
import { ColumnDropZone } from '@/presentation/board/ColumnDropZone';
import { DraggableSceneCard } from '@/presentation/board/DraggableSceneCard';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';

import { aColumnView } from '@tests/support/factories/aColumnView';
import { aScene } from '@tests/support/factories/aScene';

const scene = aScene({ title: makeBrand<string, 'SceneTitle'>('Chegada') });
const columns = [aColumnView({ step: 1, scenes: [scene] })];

const setup = () => {
  const onDrop = vi.fn();
  const view = render(
    <BoardDnd columns={columns} onDrop={onDrop}>
      <DraggableSceneCard scene={scene} pending={false} onOpen={vi.fn()} />
    </BoardDnd>,
  );
  const handle = screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') });
  return { onDrop, handle, ...view };
};

describe('presentation · board · BoardDnd', () => {
  it('mostra o que recebe', () => {
    setup();
    expect(screen.getByRole('heading', { level: 3, name: 'Chegada' })).toBeInTheDocument();
  });

  it('as instruções para o leitor de tela estão em português e dizem a verdade: há teclado', () => {
    setup();
    expect(document.body).toHaveTextContent(dragCopy.instructions);
  });

  it('pegar a cena pelo teclado, com Espaço, é anunciado em português', async () => {
    const { handle } = setup();
    handle.focus();
    await userEvent.setup().keyboard(' ');
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('Pegou a cena Chegada.'),
    );
  });

  it('o cartão que acompanha a mão não abre a cena, e a pegada continua', async () => {
    const onOpen = vi.fn();
    render(
      <BoardDnd columns={columns} onDrop={vi.fn()}>
        <DraggableSceneCard scene={scene} pending={false} onOpen={onOpen} />
      </BoardDnd>,
    );
    screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') }).focus();
    const user = userEvent.setup();
    await user.keyboard(' ');
    const titles = await screen.findAllByRole('heading', { level: 3, name: 'Chegada' });
    expect(titles).toHaveLength(2);
    await user.click(within(titles[1] as HTMLElement).getByRole('button', { name: 'Chegada' }));
    expect(onOpen).not.toHaveBeenCalled();
  });

  it('Esc cancela, é anunciado, e não pede nada', async () => {
    const { handle, onDrop } = setup();
    handle.focus();
    const user = userEvent.setup();
    await user.keyboard(' ');
    await user.keyboard('{Escape}');
    await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(dragCopy.cancelled));
    expect(onDrop).not.toHaveBeenCalled();
  });

  it('soltar sobre um destino pede ao onDrop a cena e o destino', async () => {
    const rect = { top: 0, left: 0, right: 100, bottom: 100, width: 100, height: 100 };
    vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(rect as DOMRect);
    const onDrop = vi.fn();
    render(
      <BoardDnd columns={columns} onDrop={onDrop}>
        <ColumnDropZone step={2}>
          <DraggableSceneCard scene={scene} pending={false} onOpen={vi.fn()} />
        </ColumnDropZone>
      </BoardDnd>,
    );
    screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') }).focus();
    const user = userEvent.setup();
    await user.keyboard(' ');
    await user.keyboard(' ');
    await waitFor(() => expect(onDrop).toHaveBeenCalledTimes(1));
    expect(onDrop.mock.calls[0]?.[0]).toBe(scene.id);
  });

  it('soltar fora de qualquer destino é anunciado e não pede nada', async () => {
    const { handle, onDrop } = setup();
    handle.focus();
    const user = userEvent.setup();
    await user.keyboard(' ');
    await user.keyboard(' ');
    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent(dragCopy.droppedOutside('Chegada')),
    );
    expect(onDrop).not.toHaveBeenCalled();
  });
});
