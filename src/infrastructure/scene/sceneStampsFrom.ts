import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { type Scene } from '@/domain/scene/Scene';
import { stampFrom } from '@/infrastructure/scene/stampFrom';

/** Lê do objeto os dois carimbos de tempo de uma cena: a criação e a última atualização. */
export const sceneStampsFrom = (
  fields: Readonly<Record<string, unknown>>,
): Result<Pick<Scene, 'createdAt' | 'updatedAt'>, MalformedResponse> =>
  chainResult(stampFrom(fields['createdAt']), (createdAt) =>
    mapResult(stampFrom(fields['updatedAt']), (updatedAt) => ({ createdAt, updatedAt })),
  );
