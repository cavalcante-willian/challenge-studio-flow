import { type ReactElement } from 'react';

import { type ErrorMessagesProps } from '@/presentation/common/ErrorMessagesProps';

/**
 * O único componente que mostra erro: uma lista de zero ou um alerta por mensagem, e por isso sem
 * condicional. Cada mensagem é um `role="alert"`, que o leitor de tela anuncia quando ela aparece.
 *
 * @param props - os identificadores e as mensagens
 * @returns um parágrafo por mensagem, ou nada
 */
export const ErrorMessages = ({ ids, messages }: ErrorMessagesProps): ReactElement => (
  <>
    {messages.map((message, index) => (
      <p key={ids[index]} id={ids[index]} role='alert' className='text-sm text-destructive'>
        {message}
      </p>
    ))}
  </>
);
