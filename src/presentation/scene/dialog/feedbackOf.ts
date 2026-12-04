import { matchKind } from '@/domain/match/matchKind';
import { type DialogFeedback } from '@/presentation/scene/dialog/DialogFeedback';
import { idleFeedback } from '@/presentation/scene/dialog/idleFeedback';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';

/**
 * O que o diálogo mostra depois de um envio que não gravou: os erros de campo, ou a mensagem da
 * gravação que falhou. Um envio que gravou fecha o diálogo, e por isso volta ao diálogo sem erro.
 *
 * @param outcome - como terminou o envio
 */
export const feedbackOf = (outcome: SaveOutcome): DialogFeedback =>
  matchKind<SaveOutcome, DialogFeedback>(outcome, {
    saved: () => idleFeedback,
    invalid: ({ fieldErrors }) => ({ ...idleFeedback, fieldErrors }),
    failed: ({ message }) => ({ ...idleFeedback, messages: [message] }),
  });
