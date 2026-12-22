import { INICIO_DATOS } from '@/domain/inicioDatos';
import { getPrisma } from '@/server/licensing/prismaStore';

/**
 * Quien se registra sólo con su WhatsApp no da su nombre y su cuenta queda con
 * uno genérico. En el panel se le llama «Alumno 1, 2, 3…» según el orden en que
 * se registró. El número cuenta a todos los alumnos, tengan nombre o no: así no
 * se recorre cuando alguno pone el suyo. En su app no cambia nada.
 */
export const NOMBRE_GENERICO = 'Futuro restaurantero';

export function numerar(alumnos: Array<{ id: string }>): (u: { id: string; name?: string | null }) => string {
  const n = new Map(alumnos.map((u, i) => [u.id, i + 1]));
  return (u) => {
    const propio = u.name?.trim();
    if (propio && propio !== NOMBRE_GENERICO) return propio;
    return n.has(u.id) ? `Alumno ${n.get(u.id)}` : 'Alumno sin nombre';
  };
}

export async function nombresDeAlumnos() {
  return numerar(
    await getPrisma().user.findMany({
      where: { role: 'owner', createdAt: { gte: new Date(INICIO_DATOS) } },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
      select: { id: true },
    }),
  );
}
