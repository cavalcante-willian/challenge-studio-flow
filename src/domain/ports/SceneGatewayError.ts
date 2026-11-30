import { type IntegrationError } from '@/domain/errors/integration/IntegrationError';
import { type SceneNotFound } from '@/domain/errors/notFound/SceneNotFound';

/**
 * As falhas que uma operação sobre cenas no servidor pode devolver: a cena não existe mais, ou a
 * conversa com o servidor falhou. Todo adaptador converte o que o ambiente lança em um destes.
 */
export type SceneGatewayError = IntegrationError | SceneNotFound;
