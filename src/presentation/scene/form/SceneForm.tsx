import { type ChangeEvent, type FormEvent, type ReactElement, useId, useState } from 'react';

import { DESCRIPTION_MAX_LENGTH } from '@/domain/scene/description/DESCRIPTION_MAX_LENGTH';
import { RECORD_LOCATION_MAX_LENGTH } from '@/domain/scene/location/RECORD_LOCATION_MAX_LENGTH';
import { SCENE_TITLE_MAX_LENGTH } from '@/domain/scene/title/SCENE_TITLE_MAX_LENGTH';
import { ErrorMessages } from '@/presentation/common/ErrorMessages';
import { type SceneFormProps } from '@/presentation/scene/form/SceneFormProps';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { errorsOfField } from '@/presentation/scene/form/errorsOfField';
import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';
import { useFocusFirstInvalid } from '@/presentation/scene/form/useFocusFirstInvalid';
import { Button } from '@/presentation/ui/button/Button';
import { Field } from '@/presentation/ui/field/Field';
import { Input } from '@/presentation/ui/input/Input';
import { Select } from '@/presentation/ui/select/Select';
import { Textarea } from '@/presentation/ui/textarea/Textarea';

/**
 * O formulário de uma cena, para criar e para editar. Cada campo é um `Field`: o rótulo é um
 * `<label>` associado, e o erro do campo, que o domínio recusou, fica ligado a ele e é anunciado.
 * O `<form>` usa `noValidate`, e as mensagens são as do projeto, e não o balão do navegador.
 * Depois de um envio recusado, o foco vai ao primeiro campo inválido. O formulário guarda só o que
 * a pessoa digita, como texto, e não sabe de regra: quem aceita ou recusa é o domínio.
 *
 * @param props - os valores iniciais, os erros, o envio e o que mostrar enquanto grava
 * @returns o formulário
 */
export const SceneForm = ({
  initial,
  submitLabel,
  stepOptions,
  fieldErrors,
  messages,
  saving,
  onSubmit,
}: SceneFormProps): ReactElement => {
  const [values, setValues] = useState<SceneFormValues>(initial);
  const form = useFocusFirstInvalid(fieldErrors);
  const messageId = useId();
  const change =
    (field: keyof SceneFormValues) =>
    (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>): void =>
      setValues({ ...values, [field]: event.target.value });
  const submit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault();
    if (!saving) onSubmit(values);
  };
  return (
    <form ref={form} noValidate onSubmit={submit} className='space-y-4'>
      <Field label={sceneFormCopy.title} errors={errorsOfField(fieldErrors, 'title')}>
        {(control) => (
          <Input
            {...control}
            value={values.title}
            onChange={change('title')}
            maxLength={SCENE_TITLE_MAX_LENGTH}
            autoComplete='off'
          />
        )}
      </Field>
      <Field label={sceneFormCopy.description} errors={errorsOfField(fieldErrors, 'description')}>
        {(control) => (
          <Textarea
            {...control}
            value={values.description}
            onChange={change('description')}
            maxLength={DESCRIPTION_MAX_LENGTH}
          />
        )}
      </Field>
      <Field label={sceneFormCopy.episode} errors={errorsOfField(fieldErrors, 'episode')}>
        {(control) => (
          <Input
            {...control}
            value={values.episode}
            onChange={change('episode')}
            inputMode='numeric'
            autoComplete='off'
          />
        )}
      </Field>
      <Field
        label={sceneFormCopy.recordLocation}
        errors={errorsOfField(fieldErrors, 'recordLocation')}
      >
        {(control) => (
          <Input
            {...control}
            value={values.recordLocation}
            onChange={change('recordLocation')}
            maxLength={RECORD_LOCATION_MAX_LENGTH}
            autoComplete='off'
          />
        )}
      </Field>
      {[stepOptions]
        .filter((options) => options.length > 0)
        .map((options) => (
          <Field key='step' label={sceneFormCopy.step} errors={errorsOfField(fieldErrors, 'step')}>
            {(control) => (
              <Select {...control} value={values.step} onChange={change('step')}>
                {options.map(({ value, label }) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        ))}
      <ErrorMessages
        ids={messages.map((_message, index) => `${messageId}-${index}`)}
        messages={messages}
      />
      {(saving ? [sceneFormCopy.saving] : []).map((text) => (
        <p key='saving' role='status' className='text-sm text-muted-foreground'>
          {text}
        </p>
      ))}
      <Button type='submit' aria-disabled={saving}>
        {submitLabel}
      </Button>
    </form>
  );
};
