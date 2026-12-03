import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { readyLoad } from '@/presentation/board/state/readyLoad';

import { aTotalCount } from '@tests/support/factories/aTotalCount';

describe('presentation · board · state · readyLoad', () => {
  it('guarda quantas páginas chegaram e o total do servidor', () => {
    const load = readyLoad(1, aTotalCount(3));
    expect([load.kind, load.pages, load.total]).toEqual(['ready', 1, 3]);
  });

  it('com o total coberto, não oferece mais nada', () => {
    expect(readyLoad(1, aTotalCount(DEFAULT_PAGE_SIZE)).more).toEqual({ kind: 'none' });
  });

  it('com itens além das páginas carregadas, oferece a página seguinte', () => {
    expect(readyLoad(1, aTotalCount(DEFAULT_PAGE_SIZE + 1)).more).toEqual({
      kind: 'available',
      page: 2,
    });
  });

  it('a página oferecida acompanha quantas já chegaram', () => {
    expect(readyLoad(2, aTotalCount(DEFAULT_PAGE_SIZE * 2 + 1)).more).toEqual({
      kind: 'available',
      page: 3,
    });
  });
});
