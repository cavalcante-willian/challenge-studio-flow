import { type ReactElement, useId } from 'react';

import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { type FieldProps } from '@/presentation/ui/field/FieldProps';

/**
 * Um campo de formulário: liga o rótulo, o controle e os erros por identificadores, num ponto só.
 * O rótulo é um `<label>` associado, e não um título ao lado, e o erro é ligado ao controle por
 * `aria-describedby` e `aria-invalid`, e anunciado como alerta. Ninguém escreve `htmlFor` nem
 * `aria-*` de formulário à mão.
 *
 * @param props - o rótulo, os erros e o controle
 * @returns o rótulo, o controle e as mensagens de erro
 */
export const Field = ({ label, errors, children }: FieldProps): ReactElement => {
  const id = useId();
  const errorIds = errors.map((_error, index) => `${id}-error-${index}`);
  return (
    <div className='space-y-1'>
      <label htmlFor={id} className='text-sm font-medium'>
        {label}
      </label>
      {children({
        id,
        'aria-describedby': errorIds.join(' ') || undefined,
        'aria-invalid': errors.length > 0,
      })}
      <ErrorMessages ids={errorIds} messages={errors} />
    </div>
  );
};
