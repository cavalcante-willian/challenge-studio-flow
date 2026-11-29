declare const brand: unique symbol;

/**
 * Um valor de tipo `T` que o compilador trata como tipo à parte, identificado por `B`. A marca
 * existe só em tempo de compilação e não custa nada em execução: impede passar um `string` solto,
 * ou o id de outra coisa, onde se espera este.
 */
export type Brand<T, B extends string> = T & { readonly [brand]: B };
