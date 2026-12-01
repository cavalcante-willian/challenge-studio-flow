import { type LogField } from '@/domain/log/LogField';
import { singleLine } from '@/infrastructure/log/line/singleLine';
import { valueTextOf } from '@/infrastructure/log/line/valueTextOf';
import { MASKED_VALUE } from '@/infrastructure/log/mask/MASKED_VALUE';
import { isSensitiveName } from '@/infrastructure/log/mask/isSensitiveName';
import { maskSecretPatterns } from '@/infrastructure/log/mask/maskSecretPatterns';

/**
 * O valor do campo como vai à linha: um campo de nome sensível vira `***`, qualquer que seja o
 * tipo do valor; o resto vira texto, passa pela varredura de segredos e cabe numa linha só.
 */
export const maskedValueOf = ({ name, value }: LogField): string =>
  isSensitiveName(name) ? MASKED_VALUE : singleLine(maskSecretPatterns(valueTextOf(value)));
