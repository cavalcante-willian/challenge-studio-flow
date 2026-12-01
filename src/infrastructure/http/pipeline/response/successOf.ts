import { type HttpSuccess } from '@/infrastructure/http/contract/HttpSuccess';

/** Monta o sucesso do cliente a partir do corpo já lido e dos cabeçalhos da resposta. */
export const successOf = (response: Response, body: unknown): HttpSuccess => ({
  body,
  header: (name) => response.headers.get(name),
});
