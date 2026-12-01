import { type Rule } from '@/domain/rule/Rule';

/** O texto tem o formato `AAAA-MM-DDTHH:mm:ss.sssZ`, com zeros à esquerda e o `Z` do UTC. */
export const hasInstantFormat: Rule<string> = (text) =>
  /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/.test(text);
