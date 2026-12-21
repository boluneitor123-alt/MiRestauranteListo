import { getAuthService } from '@/server/auth';
import { correoDeWhatsapp } from '@/server/auth/whatsapp';
import { json, readJson, str } from '@/server/http';
import { avisarAlClub } from '@/server/registroWhatsapp';
import { telefonoMx } from '@/domain/telefono';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `POST /api/acceso/whatsapp` — «Entrar con tu WhatsApp» en Iniciar sesión.
 *
 * Nunca abre la sesión aquí (cualquiera puede escribir el número de otro): si el número tiene cuenta,
 * el Club le manda su acceso a ese WhatsApp y entra desde el botón. La respuesta es la misma tenga o no
 * cuenta, para no revelar qué números están registrados.
 */
export async function POST(request: Request) {
  const body = await readJson(request);
  const telefono = telefonoMx(str(body.telefono) ?? '');
  if (!telefono) return json({ ok: false, error: 'telefono-invalido' }, 400);
  const service = await getAuthService();
  if (await service.tieneCuenta(correoDeWhatsapp(telefono))) {
    const aviso = await avisarAlClub({ telefono, nueva: false, origen: 'login', soloAcceso: true });
    if (!aviso.ok) console.error('[acceso] el Club no mandó el acceso', aviso.motivo);
  }
  return json({ ok: true });
}
