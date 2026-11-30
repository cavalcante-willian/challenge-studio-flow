// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { monotonicNow } from '@/infrastructure/http/pipeline/completion/monotonicNow';

describe('infrastructure · http · pipeline · completion · monotonicNow', () => {
  it('lê o relógio monotônico, e não o de parede', () => {
    vi.spyOn(performance, 'now').mockReturnValue(123.5);
    expect(monotonicNow()).toBe(123.5);
  });

  it('nunca anda para trás entre duas leituras', () => {
    const first = monotonicNow();
    expect(monotonicNow()).toBeGreaterThanOrEqual(first);
  });
});
