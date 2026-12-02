import { type Scene } from '@/domain/scene/Scene';

/** A cena com os carimbos de tempo como texto. */
export type PlainScene = Omit<Scene, 'createdAt' | 'updatedAt'> & {
  readonly createdAt: string;
  readonly updatedAt: string;
};

/**
 * A cena com os dois carimbos como texto. `Stamp` carrega funções, e dois carimbos iguais não são
 * `toEqual` quando cada um tem as suas: o teste compara o texto deles.
 */
export const plainScene = (scene: Scene): PlainScene => ({
  ...scene,
  createdAt: scene.createdAt.asText(),
  updatedAt: scene.updatedAt.asText(),
});
