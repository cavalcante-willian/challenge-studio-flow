import { secretPatterns } from '@/infrastructure/log/mask/secretPatterns';

/** Troca por `***` as formas conhecidas de segredo que aparecem no texto, e deixa o resto. */
export const maskSecretPatterns = (text: string): string =>
  secretPatterns.reduce(
    (masked, { pattern, replacement }) => masked.replace(pattern, replacement),
    text,
  );
