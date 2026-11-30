// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { elapsedSince } from '@/infrastructure/http/pipeline/completion/elapsedSince';

describe('infrastructure · http · pipeline · completion · elapsedSince', () => {
  it('mede a diferença entre a hora de início e a de agora', () => {
    vi.spyOn(performance, 'now').mockReturnValue(150);
    expect(elapsedSince(100)).toBe(50);
  });

  it('dá zero quando nada passou', () => {
    vi.spyOn(performance, 'now').mockReturnValue(100);
    expect(elapsedSince(100)).toBe(0);
  });

  it('não depende do relógio de parede, que pode andar para trás', () => {
    vi.spyOn(Date, 'now').mockReturnValue(0);
    vi.spyOn(performance, 'now').mockReturnValue(240.7);
    expect(elapsedSince(200)).toBeCloseTo(40.7);
  });
});
