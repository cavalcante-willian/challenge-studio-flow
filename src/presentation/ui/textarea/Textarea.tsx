import { type ReactElement } from 'react';

import { cn } from '@/presentation/ui/cn';
import { type TextareaProps } from '@/presentation/ui/textarea/TextareaProps';

/**
 * Um campo de várias linhas nativo com a aparência do projeto. O destaque de erro vem de
 * `aria-invalid`, que também é o que o leitor de tela anuncia.
 *
 * @param props - as props de `TextareaProps`
 * @returns o `<textarea>`
 */
export const Textarea = ({ className, ...props }: TextareaProps): ReactElement => (
  <textarea
    className={cn(
      'flex min-h-20 w-full rounded-md border border-input bg-background px-3 py-2 text-sm',
      'placeholder:text-muted-foreground',
      'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
      'focus-visible:ring-offset-2 focus-visible:ring-offset-background',
      'aria-invalid:border-destructive aria-invalid:focus-visible:ring-destructive',
      'disabled:cursor-not-allowed disabled:opacity-50',
      className,
    )}
    {...props}
  />
);
