import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { recordLocationFrom } from '@/infrastructure/scene/recordLocationFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · recordLocationFrom', () => {
  it('lê o local e tira os espaços das pontas', () => {
    expect(outcomeOf(recordLocationFrom(' Praça Central '))).toEqual({ value: 'Praça Central' });
  });

  it.each([undefined, null, ''])('lê %j como o local vazio: ele é opcional', (value) => {
    expect(outcomeOf(recordLocationFrom(value))).toEqual({ value: '' });
  });

  it.each([5, true, 'a'.repeat(81), 'a\nb'])('recusa %j com MalformedResponse', (value) => {
    expect(outcomeOf(recordLocationFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
