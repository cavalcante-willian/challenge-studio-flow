import { describe, expect, it } from 'vitest';

import { appCopy } from '@/presentation/app/appCopy';

describe('presentation · app · appCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(appCopy).filter((text) => text.trim() === '')).toEqual([]);
  });
});
