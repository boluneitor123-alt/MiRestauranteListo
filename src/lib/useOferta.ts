'use client';

import { useEffect, useState } from 'react';
import { PRECIO_INICIAL } from '@/domain/precio';

/** El precio normal y el de oferta tal como están en el panel. `oferta` es null si está apagada. */
export function useOferta(): { normal: number; oferta: number | null } {
  const [p, setP] = useState<{ normal: number; oferta: number | null }>({
    normal: PRECIO_INICIAL.listPrice ?? PRECIO_INICIAL.price,
    oferta: PRECIO_INICIAL.listPrice ? PRECIO_INICIAL.price : null,
  });
  useEffect(() => {
    fetch('/api/oferta')
      .then((r) => r.json())
      .then((r) => {
        if (r?.ok && typeof r.price === 'number') setP({ normal: r.price, oferta: r.trialPrice > 0 ? r.trialPrice : null });
      })
      .catch(() => undefined);
  }, []);
  return p;
}
