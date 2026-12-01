import { type SceneDescription } from '@/domain/scene/description/SceneDescription';
import { type EpisodeNumber } from '@/domain/scene/episode/EpisodeNumber';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type RecordLocation } from '@/domain/scene/location/RecordLocation';
import { type Position } from '@/domain/scene/position/Position';
import { type RecordDate } from '@/domain/scene/recordDate/RecordDate';
import { type SceneTitle } from '@/domain/scene/title/SceneTitle';
import { type StepId } from '@/domain/step/StepId';

/**
 * Uma cena do quadro, imutável: mudar a etapa devolve outra cena. Tem o que a pessoa vê e edita
 * (título, descrição, episódio, data e local de gravação) e o que o quadro precisa para
 * ordená-la (etapa e posição). Não tem `columnId`: a coluna é a etapa, e guardar as duas
 * deixaria uma divergir da outra.
 */
export interface Scene {
  readonly id: SceneId;
  readonly title: SceneTitle;
  readonly description: SceneDescription;
  readonly step: StepId;
  readonly position: Position;
  readonly episode: EpisodeNumber;
  readonly recordDate: RecordDate;
  readonly recordLocation: RecordLocation;
}
