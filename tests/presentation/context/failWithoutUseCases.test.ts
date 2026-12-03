import { describe, expect, it } from 'vitest';

import { failWithoutUseCases } from '@/presentation/context/failWithoutUseCases';

describe('presentation · context · failWithoutUseCases', () => {
  it('falha na hora e diz o que falta: um UseCasesProvider acima na árvore', () => {
    expect(() => failWithoutUseCases()).toThrow(
      'useUseCases precisa de um UseCasesProvider acima na árvore.',
    );
  });
});
