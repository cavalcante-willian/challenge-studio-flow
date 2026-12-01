import { type Brand } from '@/domain/value/Brand';

/**
 * Um momento único, em texto ISO-8601 em UTC com milissegundos, terminado em `Z`
 * (`2025-06-05T23:23:13.281Z`). Não depende do fuso de quem olha, e com o formato fixo a ordem
 * alfabética é a ordem cronológica. Não é `Date`: o único código que a usa é o relógio do sistema.
 */
export type Instant = Brand<string, 'Instant'>;
