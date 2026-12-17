'use client';

import { StoreProvider } from '@/state/store';
import { App } from '@/components/app/App';
import { Actualizador } from '@/components/app/Actualizador';

/** App del emprendedor (README § 1). */
export default function AppPage() {
  return (
    <StoreProvider>
      <App />
      <Actualizador />
    </StoreProvider>
  );
}
