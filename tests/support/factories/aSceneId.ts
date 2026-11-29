import { type SceneId } from '@/domain/scene/id/SceneId';
import { makeBrand } from '@/domain/value/makeBrand';

/** Um id de cena para os testes. */
export const aSceneId = (text: string): SceneId => makeBrand<string, 'SceneId'>(text);
