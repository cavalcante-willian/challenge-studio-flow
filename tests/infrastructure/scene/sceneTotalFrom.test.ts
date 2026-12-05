import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';
import { sceneTotalFrom } from '@/infrastructure/scene/sceneTotalFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

const success = (body: unknown, total: string | null): HttpSuccess => ({
  body,
  header: (name) => (name === 'X-Total-Count' ? total : null),
});

describe('infrastructure · scene · sceneTotalFrom', () => {
  it('lê o total do cabeçalho', () => {
    expect(outcomeOf(sceneTotalFrom(success([], '47')))).toEqual({ value: 47 });
  });

  it('lê o zero de uma produção sem cenas', () => {
    expect(outcomeOf(sceneTotalFrom(success([], '0')))).toEqual({ value: 0 });
  });

  it('não olha o corpo: o total não é o tamanho da página de uma cena', () => {
    expect(outcomeOf(sceneTotalFrom(success([aSceneJson()], '47')))).toEqual({ value: 47 });
  });

  it('lê o total mesmo quando o corpo não é uma lista, porque o corpo não é lido', () => {
    expect(outcomeOf(sceneTotalFrom(success('qualquer coisa', '3')))).toEqual({ value: 3 });
  });

  it.each([null, '', 'abc', '-1', '1.5'])(
    'recusa o cabeçalho %j com MalformedResponse',
    (header) => {
      expect(outcomeOf(sceneTotalFrom(success([], header)))).toEqual({
        error: malformedResponseError(),
      });
    },
  );
});
