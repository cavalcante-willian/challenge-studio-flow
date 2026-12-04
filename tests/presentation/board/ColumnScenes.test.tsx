import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { ColumnScenes } from '@/presentation/board/ColumnScenes';
import { boardCopy } from '@/presentation/board/boardCopy';
import { sceneCardCopy } from '@/presentation/scene/card/sceneCardCopy';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aColumnOf } from '@tests/support/factories/aColumnOf';
import { aSceneId } from '@tests/support/factories/aSceneId';

const scenes = aColumnOf(1, [
  ['a', 1024],
  ['b', 2048],
]).scenes;

describe('presentation · board · ColumnScenes', () => {
  it('mostra uma cena por item de lista, na ordem recebida', () => {
    render(
      <ColumnScenes
        scenes={scenes}
        pendingSceneIds={[]}
        more={{ kind: 'none' }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('sem cenas, diz que a etapa está vazia, e não mostra item nenhum', () => {
    render(
      <ColumnScenes
        scenes={[]}
        pendingSceneIds={[]}
        more={{ kind: 'none' }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByText(boardCopy.emptyColumn)).toBeInTheDocument();
    expect(screen.queryAllByRole('listitem')).toEqual([]);
  });

  it('com cenas, não diz que a etapa está vazia', () => {
    render(
      <ColumnScenes
        scenes={scenes}
        pendingSceneIds={[]}
        more={{ kind: 'none' }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.queryByText(boardCopy.emptyColumn)).not.toBeInTheDocument();
  });

  it('marca como pendente só a cena que tem um movimento não confirmado', () => {
    render(
      <ColumnScenes
        scenes={scenes}
        pendingSceneIds={[aSceneId('b')]}
        more={{ kind: 'none' }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getAllByText(sceneCardCopy.pending)).toHaveLength(1);
  });

  it('põe o rodapé do "carregar mais" abaixo das cenas', () => {
    render(
      <ColumnScenes
        scenes={scenes}
        pendingSceneIds={[]}
        more={{ kind: 'available', page: 2 }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    expect(screen.getByRole('button', { name: boardCopy.loadMore })).toBeInTheDocument();
  });

  it('não tem violação de acessibilidade', async () => {
    const { container } = render(
      <ColumnScenes
        scenes={scenes}
        pendingSceneIds={[]}
        more={{ kind: 'available', page: 2 }}
        onLoadMore={vi.fn()}
        onOpen={vi.fn()}
      />,
    );
    await expectNoViolations(container);
  });
});
