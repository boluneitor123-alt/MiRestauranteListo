import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { getAuthService, SESSION_COOKIE } from '@/server/auth';
import { EVENTOS } from '@/content/medicion';
import { medirUnaVezPorCuenta } from '@/server/medicion/registro';
import { sessionCookie } from '@/server/auth/cookie';
import { baseUrl, exchange, isProvider, providerReady, shortCookie, STATE_COOKIE } from '@/server/auth/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const base = baseUrl(request);
  const url = new URL(request.url);
  const fail = (why = 'error') => {
    const r = NextResponse.redirect(`${base}/cuenta?entrar=${why}#login`, 303);
    r.headers.append('Set-Cookie', shortCookie(STATE_COOKIE, '', 0));
    return r;
  };
  if (!isProvider(provider) || !providerReady(provider)) return fail();
  const [state, device] = ((await cookies()).get(STATE_COOKIE)?.value ?? '').split('.');
  const code = url.searchParams.get('code');
  if (!code || !state || url.searchParams.get('state') !== state) return fail(url.searchParams.get('error') ? 'cancelado' : 'error');

  const who = await exchange(provider, base, code);
  if (who === 'noEmail') return fail('sincorreo');
  if (!who) return fail();

  const service = await getAuthService();
  const r = await service.loginExternal({ email: who.email, name: who.name, deviceId: device || undefined });
  if (!r.ok) return fail();
  if (r.created) {
    await medirUnaVezPorCuenta({
      evento: EVENTOS.completeRegistration, request, userId: r.user.id, email: r.user.email, url: `${base}/cuenta`, datos: { via: provider },
      bitacora: { deviceId: device || undefined, path: '/cuenta', props: { via: provider } },
    });
  }
  const to = r.user.role === 'admin' ? '/admin' : r.created ? '/app?nuevo=1' : '/app';
  const res = NextResponse.redirect(`${base}${to}`, 303);
  res.headers.append('Set-Cookie', sessionCookie(SESSION_COOKIE, r.token, r.expiresAt));
  res.headers.append('Set-Cookie', shortCookie(STATE_COOKIE, '', 0));
  return res;
}
