import { describe, expect, it } from 'vitest';

import { chosenProductionOf } from '@/presentation/production/chosenProductionOf';

import { aProduction } from '@tests/support/factories/aProduction';
import { aProductionId } from '@tests/support/factories/aProductionId';

const first = aProduction({ id: aProductionId('1'), name: 'Renascer' });
const second = aProduction({ id: aProductionId('2'), name: 'Pantanal' });

describe('presentation · production · chosenProductionOf', () => {
  it('a produção que a pessoa escolheu vale, mesmo não sendo a primeira', () => {
    expect(chosenProductionOf([first, second], '2')).toEqual([second]);
  });

  it('sem escolha, vale a primeira', () => {
    expect(chosenProductionOf([first, second], '')).toEqual([first]);
  });

  it('com um id que não está na lista, vale a primeira', () => {
    expect(chosenProductionOf([first, second], '9')).toEqual([first]);
  });

  it('sem produção nenhuma, não vale nenhuma', () => {
    expect(chosenProductionOf([], '1')).toEqual([]);
  });
});
