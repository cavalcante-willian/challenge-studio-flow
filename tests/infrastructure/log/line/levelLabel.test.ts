// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { type LogLevel } from '@/domain/log/LogLevel';
import { levelLabel } from '@/infrastructure/log/line/levelLabel';

describe('infrastructure · log · line · levelLabel', () => {
  it.each<[LogLevel, string]>([
    ['debug', 'DEBUG   '],
    ['info', 'INFO    '],
    ['warn', 'WARN    '],
    ['error', 'ERROR   '],
    ['critical', 'CRITICAL'],
  ])('escreve %s em maiúsculas e com 8 caracteres', (level, expected) => {
    expect(levelLabel(level)).toBe(expected);
  });
});
