import { describe, expect, it } from 'vitest';

import { hasChanges } from '@/domain/scene/edit/rule/hasChanges';
import { makeBrand } from '@/domain/value/makeBrand';

import { aSceneChanges } from '@tests/support/factories/aSceneChanges';

describe('domain · scene · edit · rule · hasChanges', () => {
  it('aceita uma edição de um campo', () => {
    expect(hasChanges({ title: makeBrand<string, 'SceneTitle'>('Novo') })).toBe(true);
  });

  it('aceita uma edição de vários campos', () => {
    expect(hasChanges(aSceneChanges())).toBe(true);
  });

  it('recusa a edição sem nenhum campo: não há o que gravar nem o que carimbar', () => {
    expect(hasChanges({})).toBe(false);
  });

  it('um campo vazio é um campo: o texto vazio é um valor que a pessoa pode ter escolhido', () => {
    expect(hasChanges({ description: makeBrand<string, 'SceneDescription'>('') })).toBe(true);
  });
});
