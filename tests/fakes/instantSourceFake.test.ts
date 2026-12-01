// @vitest-environment node
import { describe, expect, it } from 'vitest';

import { instantSourceFake } from '@tests/fakes/instantSourceFake';
import { anInstant } from '@tests/support/factories/anInstant';

const A = anInstant('2026-11-27T15:25:46.276Z');
const B = anInstant('2026-11-27T15:25:46.299Z');
const C = anInstant('2026-11-27T15:25:47.000Z');

describe('tests · fakes · instantSourceFake', () => {
  it('devolve os instantes dados, um por chamada e na ordem', () => {
    const source = instantSourceFake(A, B, C);
    expect([source.now(), source.now(), source.now()]).toEqual([A, B, C]);
  });

  it('repete o último instante quando os dados acabam', () => {
    const source = instantSourceFake(A, B);
    expect([source.now(), source.now(), source.now(), source.now()]).toEqual([A, B, B, B]);
  });
});
