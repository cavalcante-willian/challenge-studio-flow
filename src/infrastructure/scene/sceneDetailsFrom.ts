import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { descriptionFrom } from '@/infrastructure/scene/descriptionFrom';
import { episodeFrom } from '@/infrastructure/scene/episodeFrom';
import { recordDateFrom } from '@/infrastructure/scene/recordDateFrom';
import { recordLocationFrom } from '@/infrastructure/scene/recordLocationFrom';
import { titleFrom } from '@/infrastructure/scene/titleFrom';

/** Lê do objeto o que a pessoa vê e edita numa cena: título, descrição, episódio, data e local. */
export const sceneDetailsFrom = (
  fields: Readonly<Record<string, unknown>>,
): Result<
  Pick<Scene, 'title' | 'description' | 'episode' | 'recordDate' | 'recordLocation'>,
  MalformedResponse
> =>
  chainResult(titleFrom(fields['title']), (title) =>
    chainResult(descriptionFrom(fields['description']), (description) =>
      chainResult(episodeFrom(fields['episode']), (episode) =>
        chainResult(recordDateFrom(fields['recordDate']), (recordDate) =>
          mapResult(recordLocationFrom(fields['recordLocation']), (recordLocation) => ({
            title,
            description,
            episode,
            recordDate,
            recordLocation,
          })),
        ),
      ),
    ),
  );
