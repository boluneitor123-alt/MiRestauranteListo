import { json } from '@/server/http';
import { PROVIDERS, providerReady } from '@/server/auth/oauth';

export const dynamic = 'force-dynamic';

/** Qué botones de "Continuar con…" se muestran. */
export async function GET() {
  return json(Object.fromEntries(PROVIDERS.map((p) => [p, providerReady(p)])));
}
