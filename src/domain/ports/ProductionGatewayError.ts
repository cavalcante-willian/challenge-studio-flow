import { type IntegrationError } from '@/domain/errors/integration/IntegrationError';

/**
 * As falhas que uma leitura de produções pode devolver: a conversa com o servidor falhou. Uma
 * listagem não tem recurso que possa sumir, e por isso não há "produção não encontrada".
 */
export type ProductionGatewayError = IntegrationError;
