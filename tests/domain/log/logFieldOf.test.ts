import { describe, expect, it } from 'vitest';

import { logFieldOf } from '@/domain/log/logFieldOf';

describe('domain · log · logFieldOf', () => {
  it('guarda o nome e o valor, separados do evento', () => {
    expect(logFieldOf('sceneId', '7')).toEqual({ name: 'sceneId', value: '7' });
  });

  it('aceita um valor de qualquer tipo', () => {
    expect(logFieldOf('to', 3).value).toBe(3);
    expect(logFieldOf('count', 0).value).toBe(0);
  });
});
