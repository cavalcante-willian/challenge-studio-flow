import { type Scene } from '@/domain/scene/Scene';

/**
 * A cena com a data de gravação como texto. `RecordDate` carrega funções, e duas datas iguais
 * não são `toEqual` quando cada uma tem as suas: o teste compara o texto delas.
 */
export const plainScene = (scene: Scene): Omit<Scene, 'recordDate'> & { recordDate: string } => ({
  ...scene,
  recordDate: scene.recordDate.asText(),
});
