import { type NetworkFailure } from '@/domain/errors/integration/NetworkFailure';

/** Cria o erro de falha de rede. A mensagem não traz a causa técnica. */
export const networkFailureError = (): NetworkFailure => ({
  category: 'integration',
  kind: 'network-failure',
  code: 'SFL-INT-NET-001',
  message: 'Não foi possível falar com o servidor. Tente de novo.',
  fieldErrors: {},
});
