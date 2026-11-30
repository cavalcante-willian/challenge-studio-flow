import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';

/** Cria o erro de resposta mal formada. A mensagem não traz o corpo recebido. */
export const malformedResponseError = (): MalformedResponse => ({
  category: 'integration',
  kind: 'malformed-response',
  code: 'SFL-INT-RES-001',
  message: 'O servidor enviou uma resposta que não foi entendida. Tente de novo.',
  fieldErrors: {},
});
