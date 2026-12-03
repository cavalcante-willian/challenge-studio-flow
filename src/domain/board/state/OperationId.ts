import { type Brand } from '@/domain/value/Brand';

/**
 * O identificador de uma operação que a tela mostra antes de o servidor confirmar. É o que liga o
 * começo de um movimento ao seu fim, a confirmação ou a falha, quando há vários em andamento.
 */
export type OperationId = Brand<string, 'OperationId'>;
