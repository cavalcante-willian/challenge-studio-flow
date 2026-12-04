import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { makeBrand } from '@/domain/value/makeBrand';
import { DraggableSceneCard } from '@/presentation/board/DraggableSceneCard';
import { dragCopy } from '@/presentation/board/dnd/dragCopy';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aScene } from '@tests/support/factories/aScene';

const scene = aScene({ title: makeBrand<string, 'SceneTitle'>('Chegada') });

describe('presentation · board · DraggableSceneCard', () => {
  it('mostra o cartão da cena', () => {
    render(<DraggableSceneCard scene={scene} pending={false} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Chegada' })).toBeInTheDocument();
  });

  it('o arrastar nasce de uma alça, um botão com nome que diz qual cena arrasta', () => {
    render(<DraggableSceneCard scene={scene} pending={false} />);
    expect(
      screen.getByRole('button', { name: dragCopy.handleLabel('Chegada') }),
    ).toBeInTheDocument();
  });

  it('a alça se anuncia como cena arrastável, em português', () => {
    render(<DraggableSceneCard scene={scene} pending={false} />);
    expect(screen.getByRole('button')).toHaveAttribute(
      'aria-roledescription',
      dragCopy.roleDescription,
    );
  });

  it('o cartão inteiro não é um botão: só a alça é, e por isso há um botão só', () => {
    render(<DraggableSceneCard scene={scene} pending={false} />);
    expect(screen.getAllByRole('button')).toHaveLength(1);
  });

  it('a cena pendente diz "Gravando…", e a que não está pendente não diz', () => {
    const { rerender } = render(<DraggableSceneCard scene={scene} pending />);
    expect(screen.getByText(sceneCardCopy.pending)).toBeInTheDocument();
    rerender(<DraggableSceneCard scene={scene} pending={false} />);
    expect(screen.queryByText(sceneCardCopy.pending)).not.toBeInTheDocument();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(<DraggableSceneCard scene={scene} pending={false} />);
    await expectNoViolations(container);
  });
});
