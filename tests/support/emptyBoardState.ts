import { emptyBoardStateOf } from '@/domain/board/state/emptyBoardStateOf';

import { aSteps } from '@tests/support/factories/aSteps';

/** O estado vazio do quadro das cinco etapas de `aSteps`: sem cenas e sem movimento pendente. */
export const emptyBoardState = emptyBoardStateOf(aSteps());
