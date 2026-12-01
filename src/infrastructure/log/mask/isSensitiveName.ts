import { sensitiveFieldNames } from '@/infrastructure/log/mask/sensitiveFieldNames';

/**
 * O nome de campo é de um dado sensível, qualquer que seja a capitalização e com ou sem `-` e `_`
 * (`Authorization`, `api_key` e `apiKey` são reconhecidos).
 */
export const isSensitiveName = (name: string): boolean =>
  sensitiveFieldNames.has(name.toLowerCase().replace(/[-_]/g, ''));
