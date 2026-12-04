import { describe, expect, it } from 'vitest';

import { errorFieldsOf } from '@/domain/log/errorFieldsOf';

describe('domain · log · errorFieldsOf', () => {
  it('um `Error` vira o nome, a mensagem e a pilha, cada um no seu campo', () => {
    const error = new TypeError('quebrou');
    expect(errorFieldsOf(error)).toEqual([
      { name: 'errorName', value: 'TypeError' },
      { name: 'errorMessage', value: 'quebrou' },
      { name: 'stack', value: error.stack },
    ]);
  });

  it.each([['texto solto'], [42], [undefined], [{ code: 7 }]])(
    'o que não é `Error`, como %j, vira um campo só, sem ser convertido',
    (thrown) => {
      expect(errorFieldsOf(thrown)).toEqual([{ name: 'thrown', value: thrown }]);
    },
  );
});
