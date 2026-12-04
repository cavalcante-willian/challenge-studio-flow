import { type ReactElement } from 'react';

import { type ProductionSelectProps } from '@/presentation/production/ProductionSelectProps';
import { productionCopy } from '@/presentation/production/productionCopy';
import { Field } from '@/presentation/ui/field/Field';
import { Select } from '@/presentation/ui/select/Select';

/**
 * A lista de escolha das produções, com o rótulo ligado ao controle. Sem nenhuma produção, a lista
 * fica desabilitada e vazia, e não some: a pessoa vê que o servidor não deu nenhuma.
 *
 * @param props - as produções, a escolhida e o aviso de que a pessoa escolheu outra
 * @returns o rótulo e a lista
 */
export const ProductionSelect = ({
  productions,
  value,
  onChange,
}: ProductionSelectProps): ReactElement => (
  <Field label={productionCopy.label} errors={[]}>
    {(control) => (
      <Select
        {...control}
        value={value}
        disabled={productions.length === 0}
        onChange={(event) => onChange(event.target.value)}
      >
        {productions.map(({ id, name }) => (
          <option key={id} value={id}>
            {name}
          </option>
        ))}
      </Select>
    )}
  </Field>
);
