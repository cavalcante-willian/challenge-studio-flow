import { describe, expect, it } from 'vitest';

import { dialogCopy } from '@/presentation/ui/dialog/dialogCopy';

describe('presentation · ui · dialog · dialogCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(dialogCopy).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('o botão de fechar se chama Fechar', () => {
    expect(dialogCopy.close).toBe('Fechar');
  });
});
