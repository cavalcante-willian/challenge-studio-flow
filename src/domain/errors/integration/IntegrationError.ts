import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type NetworkFailure } from '@/domain/errors/integration/NetworkFailure';
import { type UnexpectedStatus } from '@/domain/errors/integration/UnexpectedStatus';

/** Todos os erros da conversa com o servidor. Um caso novo da categoria entra só nesta união. */
export type IntegrationError = MalformedResponse | NetworkFailure | UnexpectedStatus;
