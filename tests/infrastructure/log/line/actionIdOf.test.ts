// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { logFieldOf } from '@/domain/log/logFieldOf';
import { actionIdOf } from '@/infrastructure/log/line/actionIdOf';

describe('infrastructure · log · line · actionIdOf', () => {
  it('devolve o actionId do evento, onde quer que ele esteja entre os campos', () => {
    const fields = [logFieldOf('sceneId', '2'), logFieldOf('actionId', 'a-1')];
    expect(actionIdOf(fields)).toBe('a-1');
  });

  it('devolve - quando o evento não pertence a nenhum gesto', () => {
    expect(actionIdOf([logFieldOf('sceneId', '2')])).toBe('-');
    expect(actionIdOf([])).toBe('-');
  });

  it('põe o actionId numa linha só', () => {
    expect(actionIdOf([logFieldOf('actionId', 'a\nb')])).toBe('a_b');
  });
});
