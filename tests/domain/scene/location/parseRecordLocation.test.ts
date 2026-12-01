import { describe, expect, it } from 'vitest';

import { invalidRecordLocationError } from '@/domain/errors/validation/invalidRecordLocationError';
import { parseRecordLocation } from '@/domain/scene/location/parseRecordLocation';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · location · parseRecordLocation', () => {
  it('lê o local como o próprio texto', () => {
    expect(outcomeOf(parseRecordLocation('Estúdio Central'))).toEqual({
      value: 'Estúdio Central',
    });
  });

  it.each(['', '   '])('lê %j como o local vazio: ele é opcional', (text) => {
    expect(outcomeOf(parseRecordLocation(text))).toEqual({ value: '' });
  });

  it('tira os espaços das pontas', () => {
    expect(outcomeOf(parseRecordLocation('  Praça  '))).toEqual({ value: 'Praça' });
  });

  it.each(['a'.repeat(81), 'a\tb', 'a\nb'])('recusa %j com InvalidRecordLocation', (text) => {
    expect(outcomeOf(parseRecordLocation(text))).toEqual({ error: invalidRecordLocationError() });
  });
});
