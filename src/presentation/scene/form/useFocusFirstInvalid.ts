import { type RefObject, useEffect, useRef } from 'react';

import { type FieldErrors } from '@/domain/validation/FieldErrors';
import { focusFirstInvalid } from '@/presentation/scene/form/focusFirstInvalid';

/**
 * Leva o foco ao primeiro campo inválido sempre que os erros de campo mudam. Devolve a ref que o
 * `<form>` recebe.
 *
 * @param fieldErrors - os erros de campo da última leitura do formulário
 */
export const useFocusFirstInvalid = (
  fieldErrors: FieldErrors,
): RefObject<HTMLFormElement | null> => {
  const form = useRef<HTMLFormElement>(null);
  useEffect(() => {
    focusFirstInvalid(form.current);
  }, [fieldErrors]);
  return form;
};
