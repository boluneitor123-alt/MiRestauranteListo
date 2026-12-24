import { getLicenseService } from '@/server/licensing';
import { hayOferta } from '@/domain/precio';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

/**
 * `GET /api/oferta` → precio, precio durante la prueba (0 = sin oferta), días de prueba y de garantía, tal como están en el panel de admin.
 * Lo lee el vendedor de WhatsApp (proyecto del Club) para decir el precio sin escribirlo a mano.
 */
export async function GET() {
  const s = await (await getLicenseService()).settings();
  return NextResponse.json(
    { ok: true, price: s.price, trialPrice: hayOferta(s) ? s.trialPrice : 0, trialDays: s.trialDays, warrantyDays: s.warrantyDays },
    { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=60' } },
  );
}
