import { type InvalidEnvironment } from '@/domain/errors/validation/InvalidEnvironment';

/**
 * Cria o erro de ambiente inválido. `field` é o nome da configuração que não serve, e a mensagem
 * não repete o valor recebido.
 */
export const invalidEnvironmentError = (field: string): InvalidEnvironment => ({
  category: 'validation',
  kind: 'invalid-environment',
  code: 'SFL-VAL-ENV-001',
  message: 'Configuração do ambiente inválida.',
  fieldErrors: { [field]: ['Ausente ou malformada.'] },
});
