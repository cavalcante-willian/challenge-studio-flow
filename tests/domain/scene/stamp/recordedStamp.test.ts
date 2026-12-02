import { describe, expect, it } from 'vitest';

import { recordedStamp } from '@/domain/scene/stamp/recordedStamp';

import { anInstant } from '@tests/support/factories/anInstant';

describe('domain · scene · stamp · recordedStamp', () => {
  it('tem o instante registrado como texto', () => {
    expect(recordedStamp(anInstant('2026-12-01T10:00:00.000Z')).asText()).toBe(
      '2026-12-01T10:00:00.000Z',
    );
  });

  it('guarda o instante que recebeu, e não o de quando é lido', () => {
    const stamp = recordedStamp(anInstant('2020-01-01T00:00:00.000Z'));
    expect([stamp.asText(), stamp.asText()]).toEqual([
      '2020-01-01T00:00:00.000Z',
      '2020-01-01T00:00:00.000Z',
    ]);
  });
});
