import { describe, expect, it } from 'vitest';
import { AuthService } from '../service';
import { MemoryAuthStore } from '../memoryStore';

describe('entrar con Google o Facebook', () => {
  it('crea la cuenta sin contraseña la primera vez y la reusa después', async () => {
    const store = new MemoryAuthStore();
    const service = new AuthService(store, () => 1_000);
    const a = await service.loginExternal({ email: 'Ana@Correo.mx', name: 'Ana López' });
    expect(a.ok && a.created).toBe(true);
    const b = await service.loginExternal({ email: 'ana@correo.mx', name: 'Ana' });
    expect(b.ok && !b.created).toBe(true);
    if (a.ok && b.ok) expect(b.user.id).toBe(a.user.id);
    // Sin contraseña, no se puede entrar con una vacía.
    expect((await service.login({ email: 'ana@correo.mx', password: '' })).ok).toBe(false);
  });
  it('entra a la cuenta que ya existía con correo y contraseña', async () => {
    const store = new MemoryAuthStore();
    const service = new AuthService(store, () => 1_000);
    const r = await service.register({ name: 'Beto', email: 'beto@correo.mx', password: 'secreta123' });
    const g = await service.loginExternal({ email: 'beto@correo.mx', name: 'Beto G' });
    expect(g.ok && !g.created).toBe(true);
    if (r.ok && g.ok) expect(g.user.id).toBe(r.user.id);
  });
});
