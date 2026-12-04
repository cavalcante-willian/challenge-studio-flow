import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { type SceneId } from '@/domain/scene/id/SceneId';
import { makeBrand } from '@/domain/value/makeBrand';
import { SceneCard } from '@/presentation/scene/card/SceneCard';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aScene } from '@tests/support/factories/aScene';

const located = aScene({
  title: makeBrand<string, 'SceneTitle'>('Chegada'),
  episode: makeBrand<number, 'EpisodeNumber'>(4),
  recordLocation: makeBrand<string, 'RecordLocation'>('Estúdio B'),
});

const renderCard = (onOpen: (id: SceneId) => void, pending = false) =>
  render(<SceneCard scene={located} pending={pending} onOpen={onOpen} />);

describe('presentation · scene · card · SceneCard', () => {
  it('mostra o título como um h3, abaixo do h2 da coluna', () => {
    renderCard(vi.fn());
    expect(screen.getByRole('heading', { level: 3, name: 'Chegada' })).toBeInTheDocument();
  });

  it('mostra o episódio', () => {
    renderCard(vi.fn());
    expect(screen.getByText(`${sceneCardCopy.episode} 4`)).toBeInTheDocument();
  });

  it('mostra o local de gravação quando há', () => {
    renderCard(vi.fn());
    expect(screen.getByText(`${sceneCardCopy.location}: Estúdio B`)).toBeInTheDocument();
  });

  it('sem local, não deixa linha vazia nem o rótulo sozinho', () => {
    render(<SceneCard scene={aScene()} pending={false} onOpen={vi.fn()} />);
    expect(screen.queryByText(new RegExp(sceneCardCopy.location))).not.toBeInTheDocument();
  });

  it('o título é um botão que abre a cena, e é o único controle do cartão', () => {
    renderCard(vi.fn());
    expect(screen.getAllByRole('button')).toHaveLength(1);
    expect(screen.getByRole('button', { name: 'Chegada' })).toBeInTheDocument();
  });

  it('o clique abre a cena, com o id dela', async () => {
    const onOpen = vi.fn();
    renderCard(onOpen);
    await userEvent.setup().click(screen.getByRole('button', { name: 'Chegada' }));
    expect(onOpen).toHaveBeenCalledWith(located.id);
  });

  it.each(['{Enter}', ' '])('o teclado (%j) faz o que o clique faz', async (key) => {
    const onOpen = vi.fn();
    renderCard(onOpen);
    screen.getByRole('button', { name: 'Chegada' }).focus();
    await userEvent.setup().keyboard(key);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });

  it('com um movimento pendente, diz "Gravando…" e fica mais apagado', () => {
    const { container } = renderCard(vi.fn(), true);
    expect(screen.getByText(sceneCardCopy.pending)).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('opacity-70');
  });

  it('sem movimento pendente, não diz "Gravando…" nem fica apagado', () => {
    const { container } = renderCard(vi.fn());
    expect(screen.queryByText(sceneCardCopy.pending)).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveClass('opacity-70');
  });

  it('não tem violação de acessibilidade, pendente ou não', async () => {
    const { container } = render(
      <>
        <SceneCard scene={located} pending={false} onOpen={vi.fn()} />
        <SceneCard scene={located} pending onOpen={vi.fn()} />
      </>,
    );
    await expectNoViolations(container);
  });
});
