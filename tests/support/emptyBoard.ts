import { emptyBoardOf } from '@/domain/board/emptyBoardOf';

import { aSteps } from '@tests/support/factories/aSteps';

/** O quadro vazio das cinco etapas de `aSteps`, para os testes que só precisam de um quadro. */
export const emptyBoard = emptyBoardOf(aSteps());
