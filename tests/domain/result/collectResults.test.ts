import { describe, expect, it } from 'vitest';

import { collectResults } from '@/domain/result/collectResults';
import { failure } from '@/domain/result/failure';
import { success } from '@/domain/result/success';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · result · collectResults', () => {
  it('junta os valores, na mesma ordem, quando todos tiveram sucesso', () => {
    const results = [
      success<number, string>(1),
      success<number, string>(2),
      success<number, string>(3),
    ];
    expect(outcomeOf(collectResults(results))).toEqual({ value: [1, 2, 3] });
  });

  it('devolve a lista vazia, com sucesso, quando não há resultado nenhum', () => {
    expect(outcomeOf(collectResults<number, string>([]))).toEqual({ value: [] });
  });

  it('devolve o primeiro erro quando algum falhou', () => {
    const results = [
      success<number, string>(1),
      failure<string, number>('primeiro'),
      failure<string, number>('segundo'),
    ];
    expect(outcomeOf(collectResults(results))).toEqual({ error: 'primeiro' });
  });

  it('não altera a lista recebida', () => {
    const results = [success<number, string>(1), success<number, string>(2)];
    collectResults(results);
    expect(results).toHaveLength(2);
  });
});
