import { ALLOWED_LAYERS, ALLOWED_PACKAGES, type Layer } from './layers';

const aliasViolation = (layer: Layer, specifier: string): string[] => {
  const target = specifier.slice(2).split('/').slice(0, 1).join('');
  const allowed: readonly string[] = [layer, ...ALLOWED_LAYERS[layer]];
  return allowed.includes(target) ? [] : [`${layer} não pode importar de ${target}: ${specifier}`];
};

const packageViolation = (layer: Layer, specifier: string): string[] =>
  ALLOWED_PACKAGES[layer](specifier) ? [] : [`${layer} não pode importar o pacote ${specifier}`];

type Handler = (layer: Layer, specifier: string) => string[];

/** A ordem importa: o primeiro padrão que casa decide; o último casa com tudo. */
const HANDLERS: readonly (readonly [RegExp, Handler])[] = [
  [/^\./, () => []],
  [/^@\//, aliasViolation],
  [/./, packageViolation],
];

const violationOf = (layer: Layer, specifier: string): string[] =>
  HANDLERS.filter(([pattern]) => pattern.test(specifier))
    .slice(0, 1)
    .flatMap(([, handler]) => handler(layer, specifier));

/**
 * O que a camada importa e não pode: camada de fora da regra de dependência ou pacote que a
 * camada não declara. O caminho relativo nunca viola aqui (o `../` é conferido à parte).
 */
export const dependencyViolations = (layer: Layer, specifiers: readonly string[]): string[] =>
  specifiers.flatMap((specifier) => violationOf(layer, specifier));
