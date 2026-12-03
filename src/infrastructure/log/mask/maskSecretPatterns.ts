import { knownSecretPatterns } from '@/infrastructure/log/mask/knownSecretPatterns';

/** Troca por `***` as formas conhecidas de segredo que aparecem no texto, e deixa o resto. */
export const maskSecretPatterns = (text: string): string =>
  knownSecretPatterns.reduce(
    (masked, { pattern, replacement }) => masked.replace(pattern, replacement),
    text,
  );
