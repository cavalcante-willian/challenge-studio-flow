import { type Brand } from '@/domain/value/Brand';

/** O local de gravação de uma cena: texto de uma linha, sem as pontas em branco, ou vazio. */
export type RecordLocation = Brand<string, 'RecordLocation'>;
