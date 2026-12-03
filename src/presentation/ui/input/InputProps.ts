import { type ComponentProps } from 'react';

/**
 * As props de um `Input`: as de um `<input>` nativo. O rótulo e o erro são de quem o usa, que liga
 * `<label htmlFor>`, `aria-describedby` e `aria-invalid`; o campo de erro se destaca por
 * `aria-invalid`, e não por uma prop própria.
 */
export type InputProps = ComponentProps<'input'>;
