import { type ReactElement } from 'react';

import { type ButtonProps } from '@/presentation/ui/button/ButtonProps';
import { buttonVariants } from '@/presentation/ui/button/buttonVariants';
import { cn } from '@/presentation/ui/cn';

/**
 * Um botão nativo com a aparência do projeto. Um botão só de ícone precisa de `aria-label`: o nome
 * acessível é de quem o usa.
 *
 * @param props - as props de `ButtonProps`
 * @returns o `<button>`
 */
export const Button = ({ className, variant, size, ...props }: ButtonProps): ReactElement => (
  <button type='button' className={cn(buttonVariants({ variant, size }), className)} {...props} />
);
