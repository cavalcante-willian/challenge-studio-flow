import { type DialogFeedback } from '@/presentation/scene/dialog/DialogFeedback';

/** O diálogo antes de qualquer envio: nenhum erro e nenhuma gravação em andamento. */
export const idleFeedback: DialogFeedback = { fieldErrors: {}, messages: [], saving: false };
