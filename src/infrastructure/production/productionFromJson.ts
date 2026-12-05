import { type MalformedResponse } from '@/domain/errors/integration/MalformedResponse';
import { type Production } from '@/domain/production/Production';
import { type Result } from '@/domain/result/Result';
import { chainResult } from '@/domain/result/chainResult';
import { mapResult } from '@/domain/result/mapResult';
import { optionalTextFrom } from '@/infrastructure/json/optionalTextFrom';
import { recordFrom } from '@/infrastructure/json/recordFrom';
import { productionIdFrom } from '@/infrastructure/production/productionIdFrom';
import { productionNameFrom } from '@/infrastructure/production/productionNameFrom';
import { stepsFromJson } from '@/infrastructure/step/stepsFromJson';

/**
 * A borda de entrada de uma produção: lê o corpo, que chega como `unknown`, e só então o entrega
 * como `Production`. O `id` e o `name` são obrigatórios, e a `description` é opcional: ausente
 * vale o texto vazio. Um campo que o domínio não conhece é ignorado.
 */
export const productionFromJson = (body: unknown): Result<Production, MalformedResponse> =>
  chainResult(recordFrom(body), (fields) =>
    chainResult(productionIdFrom(fields.id), (id) =>
      chainResult(productionNameFrom(fields.name), (name) =>
        chainResult(optionalTextFrom(fields.description), (description) =>
          mapResult(stepsFromJson(fields.steps), (steps) => ({ id, name, description, steps })),
        ),
      ),
    ),
  );
