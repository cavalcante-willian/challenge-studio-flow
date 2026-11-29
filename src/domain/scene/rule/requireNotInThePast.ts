import { recordDateInPastError } from '@/domain/errors/validation/recordDateInPastError';
import { requireThat } from '@/domain/rule/requireThat';
import { isNotInThePast } from '@/domain/scene/rule/isNotInThePast';

/**
 * Confere a data de gravação: devolve a própria entrada se a data é hoje ou posterior, ou o
 * `RecordDateInPast` se é anterior.
 */
export const requireNotInThePast = requireThat(isNotInThePast, () => recordDateInPastError());
