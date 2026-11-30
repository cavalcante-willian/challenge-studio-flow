// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { errorCodeEntries } from '@tests/support/architecture/errorCodeEntries';
import { errorCodeViolations } from '@tests/support/architecture/errorCodeViolations';
import { layerSources } from '@tests/support/architecture/layerSources';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const check = (files: Record<string, string>): string[] =>
  errorCodeViolations(
    Object.entries(files).flatMap(([file, text]) =>
      errorCodeEntries(file, parseSource(file, text)),
    ),
  );

const variant = (code: string): string =>
  `export interface Erro { readonly kind: 'erro'; readonly code: ${code}; }`;

describe('arquitetura · códigos de erro', () => {
  it('aceita um código no formato', () => {
    expect(check({ 'a.ts': variant("'SFL-REG-STP-001'") })).toEqual([]);
  });

  it.each(['SFL-REG-STP-1', 'sfl-reg-stp-001', 'SFL-REGRA-STP-001', 'ERRO-001'])(
    'acusa o código %s fora do formato',
    (code) => {
      expect(check({ 'a.ts': variant(`'${code}'`) })).toEqual([
        `a.ts: o código ${code} não segue SFL-<CAT>-<ÁREA>-<SEQ>`,
      ]);
    },
  );

  it('acusa um código repetido entre dois erros', () => {
    const files = {
      'a.ts': variant("'SFL-REG-STP-001'"),
      'b.ts': variant("'SFL-REG-STP-001'"),
    };
    expect(check(files)).toEqual(['b.ts: o código SFL-REG-STP-001 já é usado por outro erro']);
  });

  it('acusa uma variante sem code', () => {
    expect(check({ 'a.ts': "export interface Erro { readonly kind: 'erro'; }" })).toEqual([
      'a.ts: Erro não declara `code` como texto literal',
    ]);
  });

  it('acusa um code que é string solta, e não literal', () => {
    expect(check({ 'a.ts': variant('string') })).toEqual([
      'a.ts: Erro não declara `code` como texto literal',
    ]);
  });

  it('não cobra código do contrato genérico (*Shape)', () => {
    expect(check({ 'DomainErrorShape.ts': variant('string') })).toEqual([]);
  });

  it('os erros de src/domain/errors têm código válido e único', () => {
    const entries = layerSources(SRC)
      .filter(({ file }) => file.startsWith('domain/errors/'))
      .flatMap(({ file, source }) => errorCodeEntries(file, source));
    expect(entries.length).toBeGreaterThan(0);
    expect(errorCodeViolations(entries)).toEqual([]);
  });
});
