import { type IntegrationError } from '@/domain/errors/integration/IntegrationError';
import { unexpectedStatusError } from '@/domain/errors/integration/unexpectedStatusError';
import { type HttpFailure } from '@/infrastructure/http/contract/HttpFailure';

/**
 * Estreita a falha do cliente para uma falha de integração, para uma rota que não tem recurso que
 * possa sumir (uma listagem). O cliente tipa o que o `onNotFound` da rota devolve como qualquer
 * falha, mas a listagem o monta como status inesperado, e por isso um "não encontrado" aqui não
 * acontece; se acontecesse, seria um 404 que ninguém previu.
 */
export const integrationFailureOf = (failure: HttpFailure): IntegrationError =>
  failure.category === 'integration' ? failure : unexpectedStatusError(404);
