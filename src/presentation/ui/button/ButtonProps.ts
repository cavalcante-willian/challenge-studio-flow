import { type ComponentProps } from 'react';

import { type VariantProps } from 'class-variance-authority';

import { type buttonVariants } from '@/presentation/ui/button/buttonVariants';

/**
 * As props de um `Button`: as de um `<button>` nativo, mais a aparência e o tamanho. `ref` é uma
 * propriedade comum, e quem não diz o `type` recebe `button`, para o botão não enviar um formulário
 * sem querer.
 */
export interface ButtonProps
  extends ComponentProps<'button'>, VariantProps<typeof buttonVariants> {}
