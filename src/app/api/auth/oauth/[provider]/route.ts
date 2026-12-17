import { NextResponse } from 'next/server';
import { authUrl, baseUrl, isProvider, newState, providerReady, shortCookie, STATE_COOKIE } from '@/server/auth/oauth';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/** `GET /api/auth/oauth/google|facebook?d=<equipo>` — manda al proveedor. */
export async function GET(request: Request, { params }: { params: Promise<{ provider: string }> }) {
  const { provider } = await params;
  const base = baseUrl(request);
  if (!isProvider(provider) || !providerReady(provider)) return NextResponse.redirect(`${base}/cuenta?entrar=no#login`, 303);
  const device = (new URL(request.url).searchParams.get('d') ?? '').replace(/[^\w-]/g, '').slice(0, 80);
  const state = newState();
  const res = NextResponse.redirect(authUrl(provider, base, state), 303);
  res.headers.append('Set-Cookie', shortCookie(STATE_COOKIE, `${state}.${device}`, 600));
  return res;
}
