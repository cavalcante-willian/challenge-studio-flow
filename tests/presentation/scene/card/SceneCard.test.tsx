import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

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

describe('presentation · scene · card · SceneCard', () => {
  it('mostra o título como um h3, abaixo do h2 da coluna', () => {
    render(<SceneCard scene={located} pending={false} />);
    expect(screen.getByRole('heading', { level: 3, name: 'Chegada' })).toBeInTheDocument();
  });

  it('mostra o episódio', () => {
    render(<SceneCard scene={located} pending={false} />);
    expect(screen.getByText(`${sceneCardCopy.episode} 4`)).toBeInTheDocument();
  });

  it('mostra o local de gravação quando há', () => {
    render(<SceneCard scene={located} pending={false} />);
    expect(screen.getByText(`${sceneCardCopy.location}: Estúdio B`)).toBeInTheDocument();
  });

  it('sem local, não deixa linha vazia nem o rótulo sozinho', () => {
    render(<SceneCard scene={aScene()} pending={false} />);
    expect(screen.queryByText(new RegExp(sceneCardCopy.location))).not.toBeInTheDocument();
  });

  it('não é um controle: o cartão só mostra, e a alça de arrastar é de quem o usa', () => {
    render(<SceneCard scene={located} pending={false} />);
    expect(screen.queryByRole('button')).not.toBeInTheDocument();
  });

  it('com um movimento pendente, diz "Gravando…" e fica mais apagado', () => {
    const { container } = render(<SceneCard scene={located} pending />);
    expect(screen.getByText(sceneCardCopy.pending)).toBeInTheDocument();
    expect(container.firstElementChild).toHaveClass('opacity-70');
  });

  it('sem movimento pendente, não diz "Gravando…" nem fica apagado', () => {
    const { container } = render(<SceneCard scene={located} pending={false} />);
    expect(screen.queryByText(sceneCardCopy.pending)).not.toBeInTheDocument();
    expect(container.firstElementChild).not.toHaveClass('opacity-70');
  });

  it('não tem violação de acessibilidade, pendente ou não', async () => {
    const { container } = render(
      <>
        <SceneCard scene={located} pending={false} />
        <SceneCard scene={located} pending />
      </>,
    );
    await expectNoViolations(container);
  });
});
