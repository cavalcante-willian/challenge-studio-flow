import { describe, expect, it } from 'vitest';

import { type LogLevel } from '@/domain/log/LogLevel';
import { isAtLeastLevel } from '@/domain/log/isAtLeastLevel';

describe('domain · log · isAtLeastLevel', () => {
  it.each<[LogLevel, LogLevel]>([
    ['info', 'info'],
    ['warn', 'info'],
    ['error', 'info'],
    ['warn', 'warn'],
    ['error', 'warn'],
    ['error', 'error'],
  ])('o nível %s passa no mínimo %s', (level, minimum) => {
    expect(isAtLeastLevel(level, minimum)).toBe(true);
  });

  it.each<[LogLevel, LogLevel]>([
    ['info', 'warn'],
    ['info', 'error'],
    ['warn', 'error'],
  ])('o nível %s não passa no mínimo %s', (level, minimum) => {
    expect(isAtLeastLevel(level, minimum)).toBe(false);
  });
});
