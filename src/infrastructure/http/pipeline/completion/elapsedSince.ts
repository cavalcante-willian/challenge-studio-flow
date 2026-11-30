import { monotonicNow } from '@/infrastructure/http/pipeline/completion/monotonicNow';

/** Quanto tempo passou desde `startedAt`, em milissegundos, pelo relógio monotônico. */
export const elapsedSince = (startedAt: number): number => monotonicNow() - startedAt;
