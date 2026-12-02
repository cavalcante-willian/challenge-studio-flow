import { describe, expect, it } from 'vitest';

import { changedFieldNames } from '@/domain/scene/edit/changedFieldNames';
import { makeBrand } from '@/domain/value/makeBrand';

import { aSceneChanges } from '@tests/support/factories/aSceneChanges';

describe('domain · scene · edit · changedFieldNames', () => {
  it('diz os nomes dos campos, em ordem alfabética', () => {
    expect(changedFieldNames(aSceneChanges())).toEqual(['episode', 'title']);
  });

  it('diz o mesmo nome qualquer que seja a ordem em que a edição foi montada', () => {
    const changes = {
      recordLocation: makeBrand<string, 'RecordLocation'>('Praça'),
      description: makeBrand<string, 'SceneDescription'>('Texto'),
    };
    expect(changedFieldNames(changes)).toEqual(['description', 'recordLocation']);
  });

  it('não diz nenhum valor', () => {
    expect(JSON.stringify(changedFieldNames(aSceneChanges()))).not.toContain('Novo título');
  });

  it('devolve a lista vazia para a edição vazia', () => {
    expect(changedFieldNames({})).toEqual([]);
  });
});
