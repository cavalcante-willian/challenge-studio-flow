import { describe, expect, it } from 'vitest';

import { type ErrorCategory } from '@/domain/errors/ErrorCategory';
import { type LogLevel } from '@/domain/log/LogLevel';
import { logLevelOf } from '@/domain/log/logLevelOf';

describe('domain · log · logLevelOf', () => {
  it.each<[ErrorCategory, LogLevel]>([
    ['rule-violation', 'info'],
    ['validation', 'info'],
    ['not-found', 'warn'],
    ['integration', 'error'],
  ])('registra um erro de %s no nível %s', (category, level) => {
    expect(logLevelOf[category]).toBe(level);
  });

  it('tem uma entrada para cada categoria de erro, e nenhuma a mais', () => {
    expect(Object.keys(logLevelOf).sort()).toEqual([
      'integration',
      'not-found',
      'rule-violation',
      'validation',
    ]);
  });

  it('não usa nível que a gravidade de uma recusa esperada não justifica', () => {
    expect(logLevelOf['rule-violation']).not.toBe('error');
    expect(logLevelOf.validation).not.toBe('error');
  });
});
