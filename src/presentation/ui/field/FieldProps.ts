import { type ReactElement } from 'react';

import { type FieldControlProps } from '@/presentation/ui/field/FieldControlProps';

/** As props de um `Field`. */
export interface FieldProps {
  /** O rótulo visível, que também é o nome acessível do controle. */
  readonly label: string;
  /** As mensagens de erro do campo, em português; lista vazia quando está tudo certo. */
  readonly errors: readonly string[];
  /** O controle, que recebe já prontos o `id` e os atributos que o ligam ao rótulo e aos erros. */
  readonly children: (control: FieldControlProps) => ReactElement;
}
