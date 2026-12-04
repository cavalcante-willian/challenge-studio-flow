import { type ValidationFailed } from '@/domain/errors/validation/ValidationFailed';
import { type SaveOutcome } from '@/presentation/scene/save/SaveOutcome';

/** Os desfechos de um envio, um por forma, para quem decide o desfecho não montar o objeto. */
export const saveResults = {
  saved: { kind: 'saved' } satisfies SaveOutcome,
  invalid: ({ fieldErrors }: ValidationFailed): SaveOutcome => ({ kind: 'invalid', fieldErrors }),
  failed: ({ message }: { readonly message: string }): SaveOutcome => ({
    kind: 'failed',
    message,
  }),
};
