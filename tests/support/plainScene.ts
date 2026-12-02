import { type Scene } from '@/domain/scene/Scene';

/** A cena com a data de gravação e os carimbos de tempo como texto. */
export type PlainScene = Omit<Scene, 'recordDate' | 'createdAt' | 'updatedAt'> & {
  readonly recordDate: string;
  readonly createdAt: string;
  readonly updatedAt: string;
};

/**
 * A cena com a data de gravação e os dois carimbos como texto. `RecordDate` e `Stamp` carregam
 * funções, e dois valores iguais não são `toEqual` quando cada um tem as suas: o teste compara o
 * texto deles.
 */
export const plainScene = (scene: Scene): PlainScene => ({
  ...scene,
  recordDate: scene.recordDate.asText(),
  createdAt: scene.createdAt.asText(),
  updatedAt: scene.updatedAt.asText(),
});
