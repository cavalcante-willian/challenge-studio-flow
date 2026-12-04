import { type ReactElement } from 'react';

import { cn } from '@/presentation/ui/cn';
import { type SelectProps } from '@/presentation/ui/select/SelectProps';

/**
 * Uma lista de escolha nativa com a aparência do projeto. O rótulo é um `<label>` associado, e as
 * opções são `<option>` de quem a usa.
 *
 * @param props - as props de `SelectProps`
 * @returns o `<select>`
 */
export const Select = ({ className, ...props }: SelectProps): ReactElement => (
  <select
    className={cn(
      'flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  />
);
