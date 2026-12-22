/**
 * Teléfonos de México para la cuenta por WhatsApp.
 *
 * La cuenta del curso guarda el número como lo guarda el vendedor del Club:
 * 52 + 10 dígitos, sin el «1» viejo de celulares. Así, si la persona entra por
 * la página y otro día por el botón de WhatsApp, cae en la misma cuenta.
 */

const soloDigitos = (s: string) => s.replace(/\D/g, '');

/** 52 + 10 dígitos, o `null` si no es un celular de México que se vea bien. */
export function telefonoMx(entrada: string): string | null {
  let d = soloDigitos(entrada ?? '');
  if (d.length === 13 && d.startsWith('521')) d = `52${d.slice(3)}`;
  if (d.length === 12 && d.startsWith('52')) d = d.slice(2);
  if (d.length !== 10) return null;
  // Ningún número de México empieza con 0 o 1 en sus 10 dígitos.
  if (/^[01]/.test(d)) return null;
  // 0000000000, 1111111111…: escrito al aire.
  if (/^(\d)\1{9}$/.test(d)) return null;
  return `52${d}`;
}

/**
 * 200 000 0000 a 200 000 0099: la clave 200 no existe en México, así que no es
 * de nadie. Sirven para probar el registro sin mandarle WhatsApp a un extraño.
 */
export const esTelefonoDePrueba = (telefono: string): boolean => /^5220000000\d{2}$/.test(telefono);

/** «442 123 4567» mientras escribe: solo agrupa, no valida. */
export function agruparTelefono(entrada: string): string {
  const d = soloDigitos(entrada).slice(0, 10);
  return [d.slice(0, 3), d.slice(3, 6), d.slice(6)].filter(Boolean).join(' ');
}
