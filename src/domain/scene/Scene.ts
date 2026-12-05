import { type ProductionId } from '@/domain/production/id/ProductionId';
import { type SceneDescription } from '@/domain/scene/description/SceneDescription';
import { type EpisodeNumber } from '@/domain/scene/episode/EpisodeNumber';
import { type SceneId } from '@/domain/scene/id/SceneId';
import { type RecordLocation } from '@/domain/scene/location/RecordLocation';
import { type Position } from '@/domain/scene/position/Position';
import { type Stamp } from '@/domain/scene/stamp/Stamp';
import { type SceneTitle } from '@/domain/scene/title/SceneTitle';
import { type StepId } from '@/domain/step/StepId';

/**
 * Uma cena do quadro, imutável: mudar a etapa devolve outra cena. Tem o que a pessoa vê e edita
 * (título, descrição, episódio e local de gravação), o que o quadro precisa para ordená-la (etapa e
 * posição) e os dois carimbos de tempo, que são do sistema: `createdAt` é o momento da criação e
 * nunca muda, e `updatedAt` é o da última atualização, novo a cada alteração. Não tem `columnId`: a
 * coluna é a etapa, e guardar as duas deixaria uma divergir da outra. Também não tem uma data de
 * gravação editável: a marcação da criação é do sistema, e quem edita não a escolhe. Pertence a uma
 * produção (`productionId`), que é dada na criação e não muda: cada produção tem o seu quadro.
 */
export interface Scene {
  readonly id: SceneId;
  readonly productionId: ProductionId;
  readonly title: SceneTitle;
  readonly description: SceneDescription;
  readonly step: StepId;
  readonly position: Position;
  readonly episode: EpisodeNumber;
  readonly recordLocation: RecordLocation;
  readonly createdAt: Stamp;
  readonly updatedAt: Stamp;
}
