import { type ReactElement } from 'react';

import { type CardProps } from '@/presentation/ui/card/CardProps';
import { cn } from '@/presentation/ui/cn';

/**
 * Uma caixa com a borda, o fundo e o espaçamento do projeto, para o conteúdo que o chamador põe
 * dentro. Cor só por token do tema.
 *
 * @param props - as props de `CardProps`
 * @returns o `<div>`
 */
export const Card = ({ className, ...props }: CardProps): ReactElement => (
  <div
    className={cn('rounded-lg border border-border bg-card p-4 text-card-foreground', className)}
    {...props}
  />
);
