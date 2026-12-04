import { describe, expect, it } from 'vitest';

import { boardCopy } from '@/presentation/board/boardCopy';

describe('presentation · board · boardCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(boardCopy).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('o botão de pedir mais e o de tentar de novo dizem o que fazem', () => {
    expect([boardCopy.loadMore, boardCopy.retry]).toEqual(['Carregar mais', 'Tentar de novo']);
  });

  it('o botão de criar diz o que cria', () => {
    expect(boardCopy.create).toBe('Criar cena');
  });
});
