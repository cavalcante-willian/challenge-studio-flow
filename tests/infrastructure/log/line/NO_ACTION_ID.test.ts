// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { NO_ACTION_ID } from '@/infrastructure/log/line/NO_ACTION_ID';

describe('infrastructure · log · line · NO_ACTION_ID', () => {
  it('é -, o que a linha mostra quando o evento não pertence a nenhum gesto', () => {
    expect(NO_ACTION_ID).toBe('-');
  });
});
