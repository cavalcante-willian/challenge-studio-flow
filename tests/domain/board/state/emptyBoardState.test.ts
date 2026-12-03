import { describe, expect, it } from 'vitest';

import { emptyBoard } from '@/domain/board/emptyBoard';
import { emptyBoardState } from '@/domain/board/state/emptyBoardState';

describe('domain · board · state · emptyBoardState', () => {
  it('é o quadro vazio e nenhum movimento pendente', () => {
    expect(emptyBoardState).toEqual({ confirmed: emptyBoard, pending: [] });
  });
});
