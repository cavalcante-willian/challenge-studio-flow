// @vitest-environment node
import { type MockInstance, describe, expect, it, vi } from 'vitest';

import { buildLogSinks } from '@/composition/buildLogSinks';
import { type EnvironmentName } from '@/composition/environment/EnvironmentName';
import { type LogLevel } from '@/domain/log/LogLevel';

// `critical` não tem método próprio: sai no método de erro do console
type Spies = Record<Exclude<LogLevel, 'critical'>, MockInstance>;

const spyOnWriters = (): Spies => ({
  debug: vi.spyOn(console, 'debug').mockImplementation(() => undefined),
  info: vi.spyOn(console, 'info').mockImplementation(() => undefined),
  warn: vi.spyOn(console, 'warn').mockImplementation(() => undefined),
  error: vi.spyOn(console, 'error').mockImplementation(() => undefined),
});

/** Escreve um evento de cada nível nos destinos do ambiente e diz quais níveis foram escritos */
const writtenLevels = (environment: EnvironmentName): LogLevel[] => {
  const spies = spyOnWriters();
  buildLogSinks(environment).forEach((sink) => {
    sink.write('debug', 'd');
    sink.write('info', 'i');
    sink.write('warn', 'w');
    sink.write('error', 'e');
  });
  return (['debug', 'info', 'warn', 'error'] as const).filter(
    (level) => spies[level].mock.calls.length > 0,
  );
};

describe('composition · buildLogSinks', () => {
  it('no desenvolvimento o console recebe todos os níveis, inclusive o `debug`', () => {
    expect(writtenLevels('development')).toEqual(['debug', 'info', 'warn', 'error']);
  });

  it('em produção o console recebe só `warn` e `error`, e nunca o `debug`', () => {
    expect(writtenLevels('production')).toEqual(['warn', 'error']);
  });

  it('nos testes não há destino nenhum', () => {
    expect(buildLogSinks('test')).toEqual([]);
  });
});
