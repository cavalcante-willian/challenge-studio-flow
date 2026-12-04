/**
 * Quanto tempo o dedo fica pressionado antes de o arrastar começar, em milissegundos. Só vale para
 * o toque: um toque rápido continua sendo um toque, e a rolagem não pega a cena sem querer. O mouse
 * não espera, e usa a distância de `DRAG_DISTANCE_PX`.
 */
export const DRAG_ACTIVATION_DELAY_MS = 200;
