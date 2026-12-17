import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

/**
 * `GET /api/version` — la versión publicada ahora mismo (el commit que Vercel
 * desplegó). El Actualizador de la app la compara con la suya para recargarse
 * cuando hay una nueva.
 */
export function GET() {
  return NextResponse.json(
    { version: process.env.VERCEL_GIT_COMMIT_SHA || 'local' },
    { headers: { 'Cache-Control': 'no-store, max-age=0' } },
  );
}
