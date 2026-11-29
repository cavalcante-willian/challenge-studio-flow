import { type Brand } from '@/domain/value/Brand';

/** A identidade de uma cena. Não se confunde com o id de nenhuma outra coisa. */
export type SceneId = Brand<string, 'SceneId'>;
