import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { type SceneId } from '@/domain/scene/id/SceneId';
import { makeBrand } from '@/domain/value/makeBrand';
import { DraggableSceneCard } from '@/presentation/board/DraggableSceneCard';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aScene } from '@tests/support/factories/aScene';

const scene = aScene({ title: makeBrand<string, 'SceneTitle'>('Chegada') });

const renderCard = (onOpen: (id: SceneId) => void, pending = false) =>
  render(<DraggableSceneCard scene={scene} pending={pending} onOpen={onOpen} />);

describe('presentation · board · DraggableSceneCard', () => {
  it('mostra o cartão da cena', () => {
    renderCard(vi.fn());
    expect(screen.getByRole('heading', { level: 3, name: 'Chegada' })).toBeInTheDocument();
  });

  it('o arrastar nasce de uma alça, um botão com nome que diz qual cena arrasta', () => {
    renderCard(vi.fn());
    expect(
      screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') }),
    ).toBeInTheDocument();
  });

  it('a alça se anuncia como cena arrastável, em português', () => {
    renderCard(vi.fn());
    expect(screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') })).toHaveAttribute(
      'aria-roledescription',
      dragCopy.roleDescription,
    );
  });

  it('há dois botões, e cada um faz uma coisa: abrir pelo título e arrastar pela alça', () => {
    renderCard(vi.fn());
    expect(
      screen.getAllByRole('button').map((button) => button.getAttribute('aria-label')),
    ).toEqual([null, dragCopy.handleLabel('Chegada')]);
  });

  it('abrir pelo título chama onOpen com a cena, e a alça não abre', async () => {
    const onOpen = vi.fn();
    renderCard(onOpen);
    const user = userEvent.setup();
    await user.click(screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') }));
    expect(onOpen).not.toHaveBeenCalled();
    await user.click(screen.getByRole('button', { name: 'Chegada' }));
    expect(onOpen).toHaveBeenCalledWith(scene.id);
  });

  it('a cena pendente diz "Gravando…", e a que não está pendente não diz', () => {
    const { rerender } = renderCard(vi.fn(), true);
    expect(screen.getByText(sceneCardCopy.pending)).toBeInTheDocument();
    rerender(<DraggableSceneCard scene={scene} pending={false} onOpen={vi.fn()} />);
    expect(screen.queryByText(sceneCardCopy.pending)).not.toBeInTheDocument();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = renderCard(vi.fn());
    await expectNoViolations(container);
  });
});
