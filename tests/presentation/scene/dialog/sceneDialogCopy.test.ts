import { describe, expect, it } from 'vitest';

import { sceneDialogCopy } from '@/presentation/scene/dialog/sceneDialogCopy';

describe('presentation · scene · dialog · sceneDialogCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(sceneDialogCopy).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('os títulos dizem o que o diálogo faz', () => {
    expect([sceneDialogCopy.detail, sceneDialogCopy.create]).toEqual([
      'Detalhes da cena',
      'Nova cena',
    ]);
  });
});
