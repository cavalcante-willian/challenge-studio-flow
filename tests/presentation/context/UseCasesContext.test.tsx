import { useContext } from 'react';

import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { UseCasesContext } from '@/presentation/context/UseCasesContext';

describe('presentation · context · UseCasesContext', () => {
  it('não tem valor padrão que funcione: sem um provedor, o valor é undefined', () => {
    const { result } = renderHook(() => useContext(UseCasesContext));
    expect(result.current).toBeUndefined();
  });
});
