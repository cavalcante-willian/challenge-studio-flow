import { describe, expect, it } from 'vitest';

import { invalidDescriptionError } from '@/domain/errors/validation/invalidDescriptionError';
import { parseSceneDescription } from '@/domain/scene/description/parseSceneDescription';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('domain · scene · description · parseSceneDescription', () => {
  it('lê a descrição como o próprio texto, com as quebras de linha do meio', () => {
    expect(outcomeOf(parseSceneDescription('um\ndois'))).toEqual({ value: 'um\ndois' });
  });

  it.each(['', '   ', '\n'])('lê %j como a descrição vazia: ela é opcional', (text) => {
    expect(outcomeOf(parseSceneDescription(text))).toEqual({ value: '' });
  });

  it('tira os espaços e as quebras das pontas', () => {
    expect(outcomeOf(parseSceneDescription('\n  texto  \n'))).toEqual({ value: 'texto' });
  });

  it.each(['a'.repeat(501), 'a\tb', '\u0000'])('recusa %j com InvalidDescription', (text) => {
    expect(outcomeOf(parseSceneDescription(text))).toEqual({ error: invalidDescriptionError() });
  });
});
