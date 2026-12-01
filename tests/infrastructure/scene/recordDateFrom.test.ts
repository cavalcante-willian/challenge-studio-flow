import { describe, expect, it } from 'vitest';

import { malformedResponseError } from '@/domain/errors/integration/malformedResponseError';
import { unscheduledRecordDate } from '@/domain/scene/recordDate/unscheduledRecordDate';
import { recordDateFrom } from '@/infrastructure/scene/recordDateFrom';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('infrastructure · scene · recordDateFrom', () => {
  it('lê uma data de calendário como a cena com dia marcado', () => {
    const outcome = outcomeOf(recordDateFrom('2025-07-20'));
    expect('value' in outcome && outcome.value.asText()).toBe('2025-07-20');
  });

  it.each([undefined, null, ''])('lê %j como a cena sem data', (value) => {
    expect(outcomeOf(recordDateFrom(value))).toEqual({ value: unscheduledRecordDate });
  });

  it.each([20250720, true, '2025-02-30', '15/03/2000', 'amanhã'])(
    'recusa %j com MalformedResponse',
    (value) => {
      expect(outcomeOf(recordDateFrom(value))).toEqual({ error: malformedResponseError() });
    },
  );
});
