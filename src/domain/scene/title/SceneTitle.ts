import { type Brand } from '@/domain/value/Brand';

/** O título de uma cena: texto sem as pontas em branco, não vazio e dentro do limite. */
export type SceneTitle = Brand<string, 'SceneTitle'>;
