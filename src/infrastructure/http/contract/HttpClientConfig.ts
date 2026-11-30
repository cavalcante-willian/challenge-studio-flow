import { type LogRecorder } from '@/domain/log/LogRecorder';
import { type Fetcher } from '@/infrastructure/http/contract/Fetcher';

/** O que a composição entrega ao cliente HTTP. */
export interface HttpClientConfig {
  /** A base da API, com a versão se houver (`https://api.exemplo.com/v1`). Vem do ambiente. */
  readonly baseUrl: string;
  /** O prazo de cada requisição, em milissegundos. */
  readonly timeoutMs: number;
  /** Quem envia pela rede: o `fetch`, em produção. */
  readonly fetcher: Fetcher;
  /** Onde a requisição registra o que aconteceu. */
  readonly log: LogRecorder;
}
