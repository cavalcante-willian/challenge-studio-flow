import { describe, expect, it } from 'vitest';

import { logLevelRank } from '@/domain/log/logLevelRank';

describe('domain · log · logLevelRank', () => {
  it('ordena os níveis do menos grave para o mais grave', () => {
    expect(logLevelRank.debug).toBeLessThan(logLevelRank.info);
    expect(logLevelRank.info).toBeLessThan(logLevelRank.warn);
    expect(logLevelRank.warn).toBeLessThan(logLevelRank.error);
  });

  it('tem uma entrada para cada nível, e nenhuma a mais', () => {
    expect(Object.keys(logLevelRank).sort()).toEqual(['debug', 'error', 'info', 'warn']);
  });
});
