import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { sceneStampsFrom } from '@/infrastructure/scene/sceneStampsFrom';

import { aSceneJson } from '@tests/support/factories/aSceneJson';
import { outcomeOf } from '@tests/support/outcomeOf';

const textsOf = (fields: Readonly<Record<string, unknown>>): unknown => {
  const outcome = outcomeOf(sceneStampsFrom(fields));
  return 'value' in outcome
    ? {
        createdAt: outcome.value.createdAt.asText(),
        updatedAt: outcome.value.updatedAt.asText(),
      }
    : outcome;
};

describe('infrastructure · scene · sceneStampsFrom', () => {
  it('lê os dois carimbos, cada um no seu campo', () => {
    const fields = aSceneJson({
      createdAt: '2026-01-02T03:04:05.006Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
    expect(textsOf(fields)).toEqual({
      createdAt: '2026-01-02T03:04:05.006Z',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
  });

  it('lê um carimbo ausente sem afetar o outro', () => {
    expect(textsOf(aSceneJson({ updatedAt: '2026-12-01T10:00:00.000Z' }))).toEqual({
      createdAt: '',
      updatedAt: '2026-12-01T10:00:00.000Z',
    });
  });

  it.each([{ createdAt: 'ontem' }, { updatedAt: 5 }])(
    'recusa %j com MalformedResponse',
    (change) => {
      expect(textsOf(aSceneJson(change))).toEqual({ error: malformedResponseError() });
    },
  );
});
