import { type Brand } from '@/domain/value/Brand';

/** A descrição de uma cena: texto de várias linhas, sem as pontas em branco, que pode ser vazio. */
export type SceneDescription = Brand<string, 'SceneDescription'>;
