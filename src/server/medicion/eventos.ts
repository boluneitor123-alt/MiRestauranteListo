import { getPrisma } from '@/server/licensing/prismaStore';

/**
 * Bitácora de lo que hace cada persona en el sitio y en la app.
 *
 * Sólo nombres conocidos (los de `EVENTOS`), sin datos personales: la cuenta
 * si hay sesión, el equipo, la página y la fuente del anuncio. Sirve para el
 * embudo y la activación del panel; Meta recibe lo mismo por el píxel.
 */
export interface EventoApp {
  name: string;
  userId?: string | null;
  deviceId?: string | null;
  path?: string | null;
  source?: string | null;
  props?: Record<string, unknown>;
}

const recortar = (s: unknown, n: number) => (typeof s === 'string' && s ? s.slice(0, n) : null);

/** Limpia las propiedades: sólo valores simples y cortos, nada anidado. */
export function limpiarProps(props: unknown): Record<string, string | number | boolean> {
  if (!props || typeof props !== 'object') return {};
  const out: Record<string, string | number | boolean> = {};
  for (const [k, v] of Object.entries(props as Record<string, unknown>).slice(0, 12)) {
    if (/email|correo|phone|tel|nombre|name|fbp|fbc|ip|ua/i.test(k)) continue;
    if (typeof v === 'string') out[k.slice(0, 40)] = v.slice(0, 120);
    else if (typeof v === 'number' && Number.isFinite(v)) out[k.slice(0, 40)] = v;
    else if (typeof v === 'boolean') out[k.slice(0, 40)] = v;
  }
  return out;
}

export async function registrarEvento(e: EventoApp): Promise<void> {
  if (!process.env.DATABASE_URL) return;
  await getPrisma().appEvent.create({
    data: {
      name: e.name.slice(0, 60),
      userId: e.userId ?? null,
      deviceId: recortar(e.deviceId, 80),
      path: recortar(e.path, 200),
      source: recortar(e.source, 80),
      props: limpiarProps(e.props),
    },
  });
}
