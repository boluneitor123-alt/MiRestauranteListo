import type { NextConfig } from 'next';

/**
 * El producto exige conexión por diseño: no se registra service worker ni caché
 * offline (README § 1.12 y § 13).
 */
const nextConfig: NextConfig = {
  reactStrictMode: true,
  /*
    Enlaces cortos para publicar en grupos de Facebook: curso.mirestaurantelisto.com/proveedores.
    Cada uno llega a /empieza con su propia fuente, para ver en el embudo («De dónde llegan»)
    qué grupo trae registros. Lo que agregue Facebook (fbclid) se conserva.
  */
  async redirects() {
    return ['proveedores', 'cafeterias', 'tacos', 'segundamano', 'restaurantes', 'hamburguesas', 'foodtrucks', 'pizzerias', 'panaderias'].map((g) => ({
      source: `/${g}`,
      destination: `/empieza?utm_source=grupo-${g}`,
      permanent: false,
    }));
  },
  /*
    La versión que se compiló: el front la compara con /api/version para
    saber cuándo hay una nueva publicada y recargarse solo (Actualizador).
  */
  env: {
    NEXT_PUBLIC_VERSION: process.env.VERCEL_GIT_COMMIT_SHA || 'local',
  },
};

export default nextConfig;
