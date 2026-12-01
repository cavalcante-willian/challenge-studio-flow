// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { logFieldOf } from '@/domain/log/logFieldOf';
import { isActionIdField } from '@/infrastructure/log/line/isActionIdField';

describe('infrastructure · log · line · isActionIdField', () => {
  it('reconhece o campo actionId', () => {
    expect(isActionIdField(logFieldOf('actionId', 'a-1'))).toBe(true);
  });

  it.each(['sceneId', 'ActionId', 'action'])('não reconhece o campo %s', (name) => {
    expect(isActionIdField(logFieldOf(name, 'a-1'))).toBe(false);
  });
});
