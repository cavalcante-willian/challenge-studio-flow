import { type Rule } from '@/domain/rule/Rule';
import { allOf } from '@/domain/rule/allOf';
import { hasExistingInstantDay } from '@/domain/time/instant/rule/hasExistingInstantDay';
import { hasHourInRange } from '@/domain/time/instant/rule/hasHourInRange';
import { hasInstantFormat } from '@/domain/time/instant/rule/hasInstantFormat';
import { hasMinuteInRange } from '@/domain/time/instant/rule/hasMinuteInRange';
import { hasSecondInRange } from '@/domain/time/instant/rule/hasSecondInRange';

/**
 * O texto é um instante: tem o formato, o dia existe e a hora, o minuto e o segundo estão na
 * faixa. As regras rodam nesta ordem e param na primeira que falha, então as de faixa só leem um
 * texto que já tem o formato.
 */
export const isInstant: Rule<string> = allOf([
  hasInstantFormat,
  hasExistingInstantDay,
  hasHourInRange,
  hasMinuteInRange,
  hasSecondInRange,
]);
