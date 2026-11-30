import { type Brand } from '@/domain/value/Brand';

/**
 * Um dia do calendário no formato `AAAA-MM-DD`, com zeros à esquerda. Não é `Date`: não tem hora
 * nem fuso, e por isso não muda de dia conforme quem olha. Com o formato fixo, a ordem alfabética
 * é a ordem cronológica.
 */
export type CalendarDate = Brand<string, 'CalendarDate'>;
