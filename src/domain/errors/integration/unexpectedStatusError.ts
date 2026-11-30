import { type UnexpectedStatus } from '@/domain/errors/integration/UnexpectedStatus';

/** Cria o erro de status inesperado. O status vai no erro; a mensagem não o repete. */
export const unexpectedStatusError = (status: number): UnexpectedStatus => ({
  category: 'integration',
  kind: 'unexpected-status',
  code: 'SFL-INT-HTP-001',
  message: 'O servidor respondeu de um jeito inesperado. Tente de novo.',
  fieldErrors: {},
  status,
});
