/** O que o `fetch` lançou foi o prazo da requisição que estourou (`AbortSignal.timeout`). */
export const isTimeout = (error: unknown): boolean =>
  error instanceof Error && error.name === 'TimeoutError';
