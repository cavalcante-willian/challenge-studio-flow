import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { descriptionFrom } from '@/infrastructure/scene/descriptionFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · descriptionFrom', () => {
  it('lê a descrição, com as quebras de linha do meio', () => {
    expect(outcomeOf(descriptionFrom('um\ndois'))).toEqual({ value: 'um\ndois' });
  });

  it.each([undefined, null, ''])('lê %j como a descrição vazia: ela é opcional', (value) => {
    expect(outcomeOf(descriptionFrom(value))).toEqual({ value: '' });
  });

  it.each([5, true, 'a'.repeat(501), 'a\tb'])('recusa %j com MalformedResponse', (value) => {
    expect(outcomeOf(descriptionFrom(value))).toEqual({ error: malformedResponseError() });
  });
});
