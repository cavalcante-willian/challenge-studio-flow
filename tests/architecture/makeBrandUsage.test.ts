// @vitest-environment node
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';

import { layerSources } from '@tests/support/architecture/layerSources';
import { makeBrandViolations } from '@tests/support/architecture/makeBrandViolations';
import { parseSource } from '@tests/support/architecture/parseSource';

const SRC = fileURLToPath(new URL('../../src', import.meta.url));

const IMPORT = "import { makeBrand } from '@/domain/value/makeBrand';";

const check = (fileName: string, text: string): string[] =>
  makeBrandViolations(fileName, parseSource(fileName, text));

describe('arquitetura · uso de makeBrand', () => {
  it('acusa makeBrand importado numa regra', () => {
    const file = 'domain/scene/rule/isOdd.ts';
    expect(check(file, IMPORT)).toEqual([
      `${file}: makeBrand só pode ser usado numa função de criação (parse* ou *Id)`,
    ]);
  });

  it('acusa makeBrand importado fora do domínio', () => {
    expect(check('presentation/board/Card.tsx', IMPORT)).toHaveLength(1);
  });

  it('aceita a função parse* do tipo', () => {
    expect(check('domain/time/calendarDate/parseCalendarDate.ts', IMPORT)).toEqual([]);
  });

  it('aceita a função *Id do tipo', () => {
    expect(check('domain/scene/id/sceneId.ts', IMPORT)).toEqual([]);
  });

  it('aceita um arquivo que não importa makeBrand', () => {
    expect(check('domain/scene/rule/isOdd.ts', "import { a } from '@/domain/a';")).toEqual([]);
  });

  it('não confunde um nome que só começa ou termina parecido', () => {
    expect(check('domain/scene/reparse.ts', IMPORT)).toHaveLength(1);
    expect(check('domain/scene/IdOf.ts', IMPORT)).toHaveLength(1);
  });

  it('as camadas de src/ respeitam a regra', () => {
    const violations = layerSources(SRC).flatMap(({ file, source }) =>
      makeBrandViolations(file, source),
    );
    expect(violations).toEqual([]);
  });
});
