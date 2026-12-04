// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { type LogLevel } from '@/domain/log/LogLevel';
import { consoleWriters } from '@/infrastructure/log/sink/consoleWriters';

const METHODS = ['debug', 'info', 'warn', 'error'] as const;

describe('infrastructure · log · sink · consoleWriters', () => {
  it.each<[LogLevel, (typeof METHODS)[number]]>([
    ['debug', 'debug'],
    ['info', 'info'],
    ['warn', 'warn'],
    ['error', 'error'],
    ['critical', 'error'],
  ])('escreve o nível %s no método %s do console, e só nele', (level, method) => {
    const spies = METHODS.map((name) =>
      vi.spyOn(console, name).mockImplementation(() => undefined),
    );
    consoleWriters[level]('a linha');
    const calledMethods = METHODS.filter((_name, index) => spies[index]?.mock.calls.length);
    expect(calledMethods).toEqual([method]);
    expect(spies[METHODS.indexOf(method)]).toHaveBeenCalledWith('a linha');
  });

  it('tem uma entrada para cada nível, e nenhuma a mais', () => {
    expect(Object.keys(consoleWriters).sort()).toEqual([
      'critical',
      'debug',
      'error',
      'info',
      'warn',
    ]);
  });
});
