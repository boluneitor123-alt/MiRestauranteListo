import { NextResponse } from 'next/server';
import { getAuthService, SESSION_COOKIE } from '@/server/auth';
import { sessionCookie } from '@/server/auth/cookie';
import { baseUrl } from '@/server/auth/oauth';
import { abrirEnlace, correoDeWhatsapp } from '@/server/auth/whatsapp';
import { medirUnaVezPorCuenta } from '@/server/medicion/registro';
import { registrarEvento } from '@/server/medicion/eventos';
import { EVENTOS } from '@/content/medicion';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `GET /entrar/<token>` — el botón de WhatsApp.
 *
 * Su teléfono es su usuario: si no tiene cuenta se crea, y entra con la sesión
 * abierta, sin contraseña. Cae en la app con la bienvenida de WhatsApp.
 */
export async function GET(request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  const base = baseUrl(request);
  const datos = abrirEnlace(token);
  if (!datos) return NextResponse.redirect(`${base}/cuenta?entrar=enlace#login`, 303);

  const service = await getAuthService();
  const r = await service.loginExternal({ email: correoDeWhatsapp(datos.p), name: datos.n || 'Futuro restaurantero' });
  if (!r.ok) return NextResponse.redirect(`${base}/cuenta?entrar=error#login`, 303);

  const fuente = new URL(request.url).searchParams.get('utm_source') ?? 'whatsapp';
  await registrarEvento({ name: EVENTOS.entroPorWhatsapp, userId: r.user.id, path: '/entrar', source: fuente, props: { nueva: !!r.created } }).catch(() => undefined);

  // El botón también crea cuentas (quien llegó por el chat): es un registro nuevo sólo si la base la acaba de crear.
  if (r.created) {
    await medirUnaVezPorCuenta({
      evento: EVENTOS.completeRegistration, request, userId: r.user.id, url: `${base}/entrar`, datos: { via: 'whatsapp-boton' },
      bitacora: { path: '/entrar', source: fuente, props: { via: 'whatsapp-boton' } },
    });
  }

  // La fuente viaja a la app para que lo que haga dentro también cuente como «whatsapp» en el panel.
  const ir = new URL(request.url).searchParams.get('ir');
  const destino = ir === 'presupuesto' ? `&ir=${ir}` : '';
  const res = NextResponse.redirect(`${base}/app?wa=${r.created ? 'nueva' : '1'}&utm_source=${encodeURIComponent(fuente)}${destino}`, 303);
  res.headers.append('Set-Cookie', sessionCookie(SESSION_COOKIE, r.token, r.expiresAt));
  res.headers.set('Cache-Control', 'no-store');
  return res;
}
