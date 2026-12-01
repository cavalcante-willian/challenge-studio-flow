import { type InvalidEpisodeNumber } from '@/domain/errors/validation/InvalidEpisodeNumber';

/** Cria o erro de episódio inválido, preso ao campo `episode`, sem repetir o texto recebido. */
export const invalidEpisodeNumberError = (): InvalidEpisodeNumber => {
  const message = 'Informe o episódio como um número inteiro positivo.';
  return {
    category: 'validation',
    kind: 'invalid-episode-number',
    code: 'SFL-VAL-EPI-001',
    message,
    fieldErrors: { episode: [message] },
  };
};
