// @vitest-environment node
import { afterEach, describe, expect, it, vi } from 'vitest';

import { systemInstantSource } from '@/infrastructure/time/systemInstantSource';

describe('infrastructure · time · systemInstantSource', () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it('devolve o relógio de parede em UTC, com milissegundos e o Z', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T15:25:46.276Z'));
    expect(systemInstantSource.now()).toBe('2026-11-27T15:25:46.276Z');
  });

  it('acompanha o relógio a cada chamada', () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-11-27T15:25:46.000Z'));
    const first = systemInstantSource.now();
    vi.advanceTimersByTime(1500);
    expect([first, systemInstantSource.now()]).toEqual([
      '2026-11-27T15:25:46.000Z',
      '2026-11-27T15:25:47.500Z',
    ]);
  });
});
