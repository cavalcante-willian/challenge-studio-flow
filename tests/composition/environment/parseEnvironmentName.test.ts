// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { parseEnvironmentName } from '@/composition/environment/parseEnvironmentName';
import { invalidEnvironmentError } from '@/domain/errors/validation/invalidEnvironmentError';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('composition · environment · parseEnvironmentName', () => {
  it.each(['development', 'production', 'test'])('aceita o modo %s', (mode) => {
    expect(outcomeOf(parseEnvironmentName(mode))).toEqual({ value: mode });
  });

  it.each([undefined, '', 'staging', 'Production', 42, 'constructor'])(
    'recusa o modo %j, apontando o campo MODE',
    (mode) => {
      expect(outcomeOf(parseEnvironmentName(mode))).toEqual({
        error: invalidEnvironmentError('MODE'),
      });
    },
  );
});
