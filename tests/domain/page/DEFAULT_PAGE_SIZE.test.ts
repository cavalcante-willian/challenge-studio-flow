import { describe, expect, it } from 'vitest';

import { DEFAULT_PAGE_SIZE } from '@/domain/page/DEFAULT_PAGE_SIZE';
import { isPageSize } from '@/domain/page/rule/isPageSize';

describe('domain · page · DEFAULT_PAGE_SIZE', () => {
  it('é de 20 itens', () => {
    expect(DEFAULT_PAGE_SIZE).toBe(20);
  });

  it('é um tamanho de página válido', () => {
    expect(isPageSize(DEFAULT_PAGE_SIZE)).toBe(true);
  });
});
