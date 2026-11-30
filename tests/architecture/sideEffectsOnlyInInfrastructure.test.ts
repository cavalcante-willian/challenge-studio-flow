// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';
import { sideEffectViolations } from '@tests/support/architecture/sideEffectViolations';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const check = (fileName: string, text: string): string[] =>
  sideEffectViolations(fileName, parseSource(fileName, text));

// a chamada é montada a partir do nome, para o texto do teste não parecer depuração esquecida
const callOn = (name: string): string => `${name}.info('x');`;

describe('arquitetura · efeitos colaterais só onde a camada permite', () => {
  it('acusa console no domínio e na infraestrutura fora do log', () => {
    expect(check('domain/a.ts', callOn('console'))).toEqual([
      'domain/a.ts: `console` só pode ser usado em infrastructure/log/',
    ]);
    expect(check('infrastructure/http/a.ts', callOn('console'))).toHaveLength(1);
  });

  it('aceita console em infrastructure/log', () => {
    expect(check('infrastructure/log/consoleSink.ts', callOn('console'))).toEqual([]);
  });

  it.each(['domain/a.ts', 'application/a.ts', 'presentation/a.tsx'])(
    'acusa o relógio e o armazenamento em %s',
    (file) => {
      expect(check(file, 'const a = new Date();')).toHaveLength(1);
      expect(check(file, 'const a = Date.now();')).toHaveLength(1);
      expect(check(file, 'const a = performance.now();')).toHaveLength(1);
      expect(check(file, "localStorage.getItem('x');")).toHaveLength(1);
      expect(check(file, "sessionStorage.setItem('x', 'y');")).toHaveLength(1);
    },
  );

  it('aceita o relógio e o armazenamento na infraestrutura', () => {
    const text = 'const a = [new Date(), performance.now(), localStorage.length];';
    expect(check('infrastructure/time/systemClock.ts', text)).toEqual([]);
  });

  it('acusa fetch fora da infraestrutura e da composição, e o aceita nelas', () => {
    expect(check('application/a.ts', "fetch('/x');")).toHaveLength(1);
    expect(check('infrastructure/http/a.ts', "fetch('/x');")).toEqual([]);
    expect(check('composition/a.ts', 'const config = { fetcher: fetch };')).toEqual([]);
  });

  it('acusa import.meta fora da composição', () => {
    expect(check('infrastructure/a.ts', 'const a = import.meta.env;')).toEqual([
      'infrastructure/a.ts: `import.meta` só pode ser lido em composition/',
    ]);
    expect(check('composition/a.ts', 'const a = import.meta.env;')).toEqual([]);
  });

  it('acusa try/catch fora da infraestrutura', () => {
    const text = 'try { run(); } catch { recover(); }';
    expect(check('domain/a.ts', text)).toEqual([
      'domain/a.ts: `try/catch` só pode existir em infrastructure/',
    ]);
    expect(check('infrastructure/http/a.ts', text)).toEqual([]);
  });

  it('não confunde o nome com o uso: propriedade, chave, variável e tipo', () => {
    const text = [
      'const date = 1;',
      'const record = { console: 1, fetch: 2, Date: 3 };',
      'const other = record.console + record.fetch;',
      'export interface Clock { readonly performance: number }',
      'export type At = Date;',
    ].join('\n');
    expect(check('domain/a.ts', text)).toEqual([]);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ file, source }) =>
      sideEffectViolations(file, source),
    );
    expect(violations).toEqual([]);
  });
});
