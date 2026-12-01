// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { logFieldOf } from '@/domain/log/logFieldOf';
import { fieldText } from '@/infrastructure/log/line/fieldText';

describe('infrastructure · log · line · fieldText', () => {
  it('escreve o campo como nome=valor', () => {
    expect(fieldText(logFieldOf('sceneId', '2'))).toBe('sceneId=2');
  });

  it('escreve o valor já mascarado', () => {
    expect(fieldText(logFieldOf('token', 'abc123'))).toBe('token=***');
  });
});
