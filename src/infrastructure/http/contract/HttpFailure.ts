import { type IntegrationError } from '@/domain/errors/integration/IntegrationError';
import { type NotFoundError } from '@/domain/errors/notFound/NotFoundError';

/** As falhas que o cliente HTTP devolve: a conversa falhou, ou a rota diz que o recurso sumiu. */
export type HttpFailure = IntegrationError | NotFoundError;
