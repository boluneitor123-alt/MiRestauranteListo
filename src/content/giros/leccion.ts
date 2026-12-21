import type { RouteTask } from '../route';

/** Una lección de certificación por giro: título, pista, por qué importa y tarea de hoy. */
export const leccion = (t: string, h: string, why: string, n: string): RouteTask => ({ t, h, why, n });
