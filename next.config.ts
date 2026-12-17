import type { NextConfig } from 'next';

/**
 * El producto exige conexión por diseño: no se registra service worker ni caché
 * offline (README § 1.12 y § 13).
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  /*
    La versión que se compiló: el front la compara con /api/version para
    saber cuándo hay una nueva publicada y recargarse solo (Actualizador).
  */
  env: {
    NEXT_PUBLIC_VERSION: process.env.VERCEL_GIT_COMMIT_SHA || 'local',
  },
};

export default nextConfig;
