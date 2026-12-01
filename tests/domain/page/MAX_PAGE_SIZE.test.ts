import { describe, expect, it } from 'vitest';

import { MAX_PAGE_SIZE } from '@/domain/page/MAX_PAGE_SIZE';

describe('domain · page · MAX_PAGE_SIZE', () => {
  it('é de 100 itens', () => {
    expect(MAX_PAGE_SIZE).toBe(100);
  });
});
