// @vitest-environment node
import { type MockInstance, describe, expect, it, vi } from 'vitest';

import { type LogLevel } from '@/domain/log/LogLevel';
import { consoleLogSink } from '@/infrastructure/log/sink/consoleLogSink';

// `critical` não tem método próprio: sai no método de erro do console
type Spies = Record<Exclude<LogLevel, 'critical'>, MockInstance>;

const spyOnWriters = (): Spies => ({
  debug: vi.spyOn(console, 'debug').mockImplementation(() => undefined),
  info: vi.spyOn(console, 'info').mockImplementation(() => undefined),
  warn: vi.spyOn(console, 'warn').mockImplementation(() => undefined),
  error: vi.spyOn(console, 'error').mockImplementation(() => undefined),
});

const writtenLevels = (spies: Spies): LogLevel[] =>
  (['debug', 'info', 'warn', 'error'] as const).filter(
    (level) => spies[level].mock.calls.length > 0,
  );

describe('infrastructure · log · sink · consoleLogSink', () => {
  it.each<[LogLevel, LogLevel[]]>([
    ['debug', ['debug', 'info', 'warn', 'error']],
    ['info', ['info', 'warn', 'error']],
    ['warn', ['warn', 'error']],
    ['error', ['error']],
  ])('com o mínimo %s, escreve só os níveis %j', (minimum, expected) => {
    const spies = spyOnWriters();
    const sink = consoleLogSink(minimum);
    sink.write('debug', 'linha debug');
    sink.write('info', 'linha info');
    sink.write('warn', 'linha warn');
    sink.write('error', 'linha error');
    expect(writtenLevels(spies)).toEqual(expected);
  });

  it('o nível `critical` passa por qualquer mínimo e sai no método de erro', () => {
    const spies = spyOnWriters();
    consoleLogSink('error').write('critical', 'linha critical');
    expect(spies.error).toHaveBeenCalledWith('linha critical');
  });

  it('escreve a linha como veio, no método do nível dela', () => {
    const spies = spyOnWriters();
    consoleLogSink('info').write('warn', '2026-11-27T15:25:46.276Z WARN [-] x sessionId=s');
    expect(spies.warn).toHaveBeenCalledWith('2026-11-27T15:25:46.276Z WARN [-] x sessionId=s');
  });
});
