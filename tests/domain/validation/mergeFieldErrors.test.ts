import { describe, expect, it } from 'vitest';

import { mergeFieldErrors } from '@/domain/validation/mergeFieldErrors';

describe('domain · validation · mergeFieldErrors', () => {
  it('junta campos diferentes, cada um com as suas mensagens', () => {
    expect(mergeFieldErrors({ title: ['a'] }, { episode: ['b'] })).toEqual({
      title: ['a'],
      episode: ['b'],
    });
  });

  it('põe as mensagens do mesmo campo na ordem em que chegam: as do primeiro antes', () => {
    expect(mergeFieldErrors({ title: ['a'] }, { title: ['b', 'c'] })).toEqual({
      title: ['a', 'b', 'c'],
    });
  });

  it('o conjunto vazio é neutro dos dois lados', () => {
    expect(mergeFieldErrors({}, { title: ['a'] })).toEqual({ title: ['a'] });
    expect(mergeFieldErrors({ title: ['a'] }, {})).toEqual({ title: ['a'] });
  });

  it('não altera nenhum dos dois conjuntos', () => {
    const first = { title: ['a'] };
    const second = { title: ['b'] };
    mergeFieldErrors(first, second);
    expect([first, second]).toEqual([{ title: ['a'] }, { title: ['b'] }]);
  });
});
