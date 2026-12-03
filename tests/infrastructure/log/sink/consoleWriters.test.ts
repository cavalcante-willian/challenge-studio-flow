// @vitest-environment node
import { describe, expect, it, vi } from 'vitest';

import { type LogLevel } from '@/domain/log/LogLevel';
import { consoleWriters } from '@/infrastructure/log/sink/consoleWriters';

const METHODS = ['debug', 'info', 'warn', 'error'] as const;

describe('infrastructure · log · sink · consoleWriters', () => {
  it.each<LogLevel>(['debug', 'info', 'warn', 'error'])(
    'escreve o nível %s no método de mesmo nome, e só nele',
    (level) => {
      const spies = METHODS.map((method) =>
        vi.spyOn(console, method).mockImplementation(() => undefined),
      );
      consoleWriters[level]('a linha');
      const calledMethods = METHODS.filter((_method, index) => spies[index]?.mock.calls.length);
      expect(calledMethods).toEqual([level]);
      expect(spies[METHODS.indexOf(level)]).toHaveBeenCalledWith('a linha');
    },
  );

  it('tem uma entrada para cada nível, e nenhuma a mais', () => {
    expect(Object.keys(consoleWriters).sort()).toEqual(['debug', 'error', 'info', 'warn']);
  });
});
