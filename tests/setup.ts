import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';

// O Testing Library só desmonta sozinho com `globals` ligado, e o projeto importa `describe`, `it`
// e `expect` de `vitest`: sem isto, a árvore de um teste ficaria na página do seguinte.
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});
