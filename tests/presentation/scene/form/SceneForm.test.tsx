import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { SceneForm } from '@/presentation/scene/form/SceneForm';
import { type SceneFormProps } from '@/presentation/scene/form/SceneFormProps';
import { emptySceneFormValues } from '@/presentation/scene/form/emptySceneFormValues';
import { sceneFormCopy } from '@/presentation/scene/form/sceneFormCopy';
import { stepOptionsOf } from '@/presentation/scene/form/stepOptionsOf';

import { expectNoViolations } from '@tests/support/axe/expectNoViolations';
import { aSceneFormValues } from '@tests/support/factories/aSceneFormValues';
import { aSteps } from '@tests/support/factories/aSteps';

const props = (overrides: Partial<SceneFormProps> = {}): SceneFormProps => ({
  initial: emptySceneFormValues,
  submitLabel: sceneFormCopy.create,
  stepOptions: [],
  fieldErrors: {},
  messages: [],
  saving: false,
  onSubmit: vi.fn(),
  ...overrides,
});

describe('presentation · scene · form · SceneForm', () => {
  it('cada campo tem o rótulo associado: é encontrado por ele', () => {
    render(<SceneForm {...props()} />);
    for (const label of [
      sceneFormCopy.title,
      sceneFormCopy.description,
      sceneFormCopy.episode,
      sceneFormCopy.recordLocation,
    ])
      expect(screen.getByLabelText(label)).toBeInTheDocument();
  });

  it('abre com os valores iniciais', () => {
    render(<SceneForm {...props({ initial: aSceneFormValues({ title: 'Chegada' }) })} />);
    expect(screen.getByLabelText(sceneFormCopy.title)).toHaveValue('Chegada');
  });

  it('sem opções de etapa, não mostra a lista de etapas', () => {
    render(<SceneForm {...props()} />);
    expect(screen.queryByLabelText(sceneFormCopy.step)).not.toBeInTheDocument();
  });

  it('com opções, mostra a lista de etapas, e a pessoa escolhe a seguinte', async () => {
    render(
      <SceneForm
        {...props({ stepOptions: stepOptionsOf(aSteps(), 1), initial: aSceneFormValues() })}
      />,
    );
    const select = screen.getByLabelText(sceneFormCopy.step);
    await userEvent.setup().selectOptions(select, '2');
    expect(select).toHaveValue('2');
  });

  it('enviar entrega ao onSubmit o que a pessoa digitou, tudo como texto', async () => {
    const onSubmit = vi.fn();
    render(<SceneForm {...props({ onSubmit })} />);
    const user = userEvent.setup();
    await user.type(screen.getByLabelText(sceneFormCopy.title), 'Chegada');
    await user.type(screen.getByLabelText(sceneFormCopy.episode), '3');
    await user.click(screen.getByRole('button', { name: sceneFormCopy.create }));
    expect(onSubmit).toHaveBeenCalledWith({
      title: 'Chegada',
      description: '',
      episode: '3',
      recordLocation: '',
      step: '',
    });
  });

  it('o Enter num campo envia o formulário', async () => {
    const onSubmit = vi.fn();
    render(<SceneForm {...props({ onSubmit })} />);
    await userEvent.setup().type(screen.getByLabelText(sceneFormCopy.title), 'A{Enter}');
    expect(onSubmit).toHaveBeenCalledTimes(1);
  });

  it('o formulário não usa a validação nativa do navegador: as mensagens são as do projeto', () => {
    const { container } = render(<SceneForm {...props()} />);
    expect(container.querySelector('form')).toHaveAttribute('novalidate');
  });

  it('o limite de cada campo de texto vai ao atributo maxLength', () => {
    render(<SceneForm {...props()} />);
    expect(screen.getByLabelText(sceneFormCopy.title)).toHaveAttribute('maxlength', '80');
    expect(screen.getByLabelText(sceneFormCopy.description)).toHaveAttribute('maxlength', '500');
    expect(screen.getByLabelText(sceneFormCopy.recordLocation)).toHaveAttribute('maxlength', '80');
  });

  it('o episódio pede o teclado numérico', () => {
    render(<SceneForm {...props()} />);
    expect(screen.getByLabelText(sceneFormCopy.episode)).toHaveAttribute('inputmode', 'numeric');
  });

  it('o erro de um campo fica ligado a ele, e o foco vai ao primeiro campo inválido', () => {
    render(
      <SceneForm
        {...props({
          fieldErrors: { episode: ['Informe o episódio.'], title: ['Informe o título.'] },
        })}
      />,
    );
    const title = screen.getByLabelText(sceneFormCopy.title);
    expect(title).toBeInvalid();
    expect(title).toHaveFocus();
    expect(screen.getByLabelText(sceneFormCopy.episode)).toBeInvalid();
    expect(screen.getByLabelText(sceneFormCopy.description)).toBeValid();
  });

  it('a mensagem de uma gravação que falhou aparece como alerta', () => {
    render(<SceneForm {...props({ messages: ['Sem conexão.'] })} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sem conexão.');
  });

  it('gravando, diz "Salvando…" e o envio é ignorado', async () => {
    const onSubmit = vi.fn();
    render(<SceneForm {...props({ saving: true, onSubmit })} />);
    expect(screen.getByRole('status')).toHaveTextContent(sceneFormCopy.saving);
    await userEvent.setup().click(screen.getByRole('button', { name: sceneFormCopy.create }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it('não tem violação de acessibilidade, com erros e com a lista de etapas', async () => {
    const { container } = render(
      <SceneForm
        {...props({
          stepOptions: stepOptionsOf(aSteps(), 2),
          initial: aSceneFormValues({ step: '2' }),
          fieldErrors: { title: ['Informe o título.'] },
        })}
      />,
    );
    await expectNoViolations(container);
  });
});
