import { describe, expect, it } from 'vitest';

import { nothingToMove } from '@/presentation/board/dnd/nothingToMove';
import { requireOtherTarget } from '@/presentation/board/dnd/requireOtherTarget';

import { outcomeOf } from '@tests/support/outcomeOf';

describe('presentation · board · dnd · requireOtherTarget', () => {
  it('aceita a cena solta sobre outro alvo', () => {
    expect(outcomeOf(requireOtherTarget('a', 'b'))).toEqual({ value: 'a' });
  });

  it('recusa a cena solta sobre ela mesma', () => {
    expect(outcomeOf(requireOtherTarget('a', 'a'))).toEqual({ error: nothingToMove });
  });
});
