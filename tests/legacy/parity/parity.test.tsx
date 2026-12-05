/**
 * A mesma bateria contra as duas implementações: o código original, extraído do histórico do git
 * para uma pasta temporária (apagada ao fim da execução), e o código novo. Onde o original ainda
 * tem o defeito, o caso é marcado como falha esperada, e o teste passa só enquanto ele continuar
 * falhando; o código novo precisa passar em todos.
 */
import { afterEach, describe, it } from 'vitest';

import { contractCases } from './contractCases';
import { legacyTarget } from './legacyTarget';
import { newTarget } from './newTarget';

describe.each([legacyTarget, newTarget])('paridade · $name', (target) => {
  afterEach(() => target.cleanup());

  contractCases.forEach(({ id, title, run }) => {
    const known = target.knownDefects.includes(id);
    const test = known ? it.fails : it;
    test(`${id}: ${title}${known ? ' (defeito conhecido)' : ''}`, () => run(target));
  });
});
