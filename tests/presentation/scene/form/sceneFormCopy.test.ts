import { describe, expect, it } from 'vitest';

import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';

describe('presentation · scene · form · sceneFormCopy', () => {
  it('nenhum texto da tabela é vazio nem só de espaços', () => {
    expect(Object.values(sceneFormCopy).filter((text) => text.trim() === '')).toEqual([]);
  });

  it('os botões dizem o que fazem', () => {
    expect([sceneFormCopy.save, sceneFormCopy.create]).toEqual(['Salvar', 'Criar']);
  });
});
