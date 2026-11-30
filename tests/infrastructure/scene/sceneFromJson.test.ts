import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneFromJson } from '@/infrastructure/scene/sceneFromJson';

import { outcomeOf } from '@tests/support/outcomeOf';

const VALID = { id: '7', step: 3, position: 2048 };

describe('infrastructure · scene · sceneFromJson', () => {
  it('lê o corpo válido como uma cena', () => {
    expect(outcomeOf(sceneFromJson(VALID))).toEqual({ value: VALID });
  });

  it('ignora os campos que o domínio não conhece, como columnId e version', () => {
    const body = { ...VALID, columnId: 'column-1', version: 0.98, title: 'A Chegada' };
    expect(outcomeOf(sceneFromJson(body))).toEqual({ value: VALID });
  });

  it.each([
    ['sem o id', { step: 3, position: 2048 }],
    ['sem a etapa', { id: '7', position: 2048 }],
    ['sem a posição', { id: '7', step: 3 }],
    ['com o id vazio', { ...VALID, id: '' }],
    ['com o id numérico', { ...VALID, id: 7 }],
    ['com a etapa fora do fluxo', { ...VALID, step: 6 }],
    ['com a etapa em texto', { ...VALID, step: '3' }],
    ['com a posição negativa', { ...VALID, position: -1 }],
    ['com a posição fracionária', { ...VALID, position: 1.5 }],
    ['com a posição nula', { ...VALID, position: null }],
  ])('devolve MalformedResponse quando o corpo vem %s', (_what, body) => {
    expect(outcomeOf(sceneFromJson(body))).toEqual({ error: malformedResponseError() });
  });

  it.each([null, undefined, [], [VALID], 'texto', 3])(
    'devolve MalformedResponse quando o corpo não é um objeto (%j)',
    (body) => {
      expect(outcomeOf(sceneFromJson(body))).toEqual({ error: malformedResponseError() });
    },
  );

  it('não repete o corpo recebido no erro', () => {
    const result = outcomeOf(sceneFromJson({ ...VALID, id: '', segredo: 'abc123' }));
    expect(JSON.stringify(result)).not.toContain('abc123');
  });
});
