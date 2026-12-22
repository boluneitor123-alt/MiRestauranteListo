/**
 * Desde cuándo cuentan los datos del panel (se publicó el anuncio de registros, 21 dic 2026).
 *
 * Lo anterior (la beta, los anuncios de clics y las pruebas del dueño) ensucia el
 * embudo, así que el panel lo ignora. No se borra nada: si un día hace falta
 * verlo, basta con mover esta fecha. Las personas que pagaron o tienen
 * cortesía siguen apareciendo en «Alumnos y accesos» para poder atenderlas.
 */
export const INICIO_DATOS = Date.UTC(2026, 11, 22, 0, 56, 0); // 21 dic 2026, 18:56 en México (UTC-6)
export const desdeInicio = (t: number) => Math.max(t, INICIO_DATOS);
