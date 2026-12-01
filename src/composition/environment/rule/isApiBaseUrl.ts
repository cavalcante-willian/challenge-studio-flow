import { hasHttpScheme } from '@/composition/environment/rule/hasHttpScheme';
import { allOf } from '@/domain/rule/allOf';

/** A base da API serve quando é uma URL `http` ou `https` que o navegador consegue interpretar. */
export const isApiBaseUrl = allOf<string>([hasHttpScheme, (text) => URL.canParse(text)]);
