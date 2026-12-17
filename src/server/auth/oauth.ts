/**
 * Entrar con Google o con Facebook (OAuth 2.0, flujo de código).
 * Solo se acepta un correo que el proveedor entrega (Google: verificado).
 * Variables: GOOGLE_CLIENT_ID / GOOGLE_CLIENT_SECRET y FACEBOOK_APP_ID / FACEBOOK_APP_SECRET.
 */
import { randomBytes } from 'node:crypto';

export type Provider = 'google' | 'facebook';
export const PROVIDERS: Provider[] = ['google', 'facebook'];
export const STATE_COOKIE = 'mrl_oauth';
const FB = 'https://graph.facebook.com/v21.0';

export const isProvider = (p: string): p is Provider => (PROVIDERS as string[]).includes(p);
export const providerReady = (p: Provider) =>
  p === 'google'
    ? !!(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET)
    : !!(process.env.FACEBOOK_APP_ID && process.env.FACEBOOK_APP_SECRET);

export function baseUrl(request: Request) {
  const env = (process.env.APP_URL ?? '').replace(/\/$/, '');
  return env || new URL(request.url).origin;
}
export const redirectUri = (base: string, p: Provider) => `${base}/api/auth/oauth/${p}/callback`;
export const newState = () => randomBytes(24).toString('base64url');

export function authUrl(p: Provider, base: string, state: string) {
  if (p === 'google') {
    const q = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID!, redirect_uri: redirectUri(base, p), response_type: 'code',
      scope: 'openid email profile', state, prompt: 'select_account',
    });
    return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
  }
  const q = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!, redirect_uri: redirectUri(base, p), response_type: 'code',
    scope: 'email,public_profile', state,
  });
  return `https://www.facebook.com/v21.0/dialog/oauth?${q}`;
}

/** Cambia el código por la identidad. `null` si algo no cuadra; `noEmail` si la cuenta no comparte correo. */
export async function exchange(p: Provider, base: string, code: string): Promise<{ email: string; name: string } | 'noEmail' | null> {
  if (p === 'google') {
    const res = await fetch('https://oauth2.googleapis.com/token', {
      method: 'POST',
      headers: { 'content-type': 'application/x-www-form-urlencoded' },
      body: new URLSearchParams({
        code, client_id: process.env.GOOGLE_CLIENT_ID!, client_secret: process.env.GOOGLE_CLIENT_SECRET!,
        redirect_uri: redirectUri(base, p), grant_type: 'authorization_code',
      }),
    });
    if (!res.ok) return null;
    const body = (await res.json()) as { id_token?: string };
    if (!body.id_token) return null;
    // El id_token llega directo de Google por TLS: basta revisar sus campos.
    try {
      const t = JSON.parse(Buffer.from(body.id_token.split('.')[1], 'base64url').toString('utf8')) as {
        aud?: string; iss?: string; exp?: number; email?: string; email_verified?: boolean | string; name?: string;
      };
      if (t.aud !== process.env.GOOGLE_CLIENT_ID) return null;
      if (t.iss !== 'https://accounts.google.com' && t.iss !== 'accounts.google.com') return null;
      if (!t.exp || t.exp * 1000 < Date.now()) return null;
      if (!t.email || !(t.email_verified === true || t.email_verified === 'true')) return null;
      return { email: t.email.toLowerCase(), name: (t.name || t.email.split('@')[0]).trim() };
    } catch {
      return null;
    }
  }
  const q = new URLSearchParams({
    client_id: process.env.FACEBOOK_APP_ID!, client_secret: process.env.FACEBOOK_APP_SECRET!,
    redirect_uri: redirectUri(base, p), code,
  });
  const tok = await fetch(`${FB}/oauth/access_token?${q}`);
  if (!tok.ok) return null;
  const { access_token } = (await tok.json()) as { access_token?: string };
  if (!access_token) return null;
  const me = await fetch(`${FB}/me?fields=name,email&access_token=${encodeURIComponent(access_token)}`);
  if (!me.ok) return null;
  const u = (await me.json()) as { name?: string; email?: string };
  if (!u.email) return 'noEmail';
  return { email: u.email.toLowerCase(), name: (u.name || u.email.split('@')[0]).trim() };
}

const secure = process.env.NODE_ENV === 'production' ? '; Secure' : '';
export const shortCookie = (name: string, value: string, maxAge: number) =>
  `${name}=${encodeURIComponent(value)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${secure}`;
