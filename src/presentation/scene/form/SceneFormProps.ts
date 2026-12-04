import { type FieldErrors } from '@/domain/validation/FieldErrors';
import { type SceneFormValues } from '@/presentation/scene/form/SceneFormValues';
import { type StepOption } from '@/presentation/scene/form/StepOption';

/** As props de um `SceneForm`. */
export interface SceneFormProps {
  /** Os valores com que o formulário abre. O formulário guarda o que a pessoa digita depois. */
  readonly initial: SceneFormValues;
  /** O texto do botão de enviar: salvar uma cena que existe, ou criar uma nova. */
  readonly submitLabel: string;
  /** As etapas que a lista de etapas oferece. Sem nenhuma, o formulário não mostra a lista. */
  readonly stepOptions: readonly StepOption[];
  /** Os erros de campo da última leitura, que o domínio recusou, pelo nome do campo. */
  readonly fieldErrors: FieldErrors;
  /** As mensagens de erro do envio que não são de um campo, em português. */
  readonly messages: readonly string[];
  /** Se há uma gravação em andamento: o envio é ignorado e o formulário diz "Salvando…". */
  readonly saving: boolean;
  /** Chamado com o que a pessoa digitou quando ela envia o formulário. */
  readonly onSubmit: (values: SceneFormValues) => void;
}
