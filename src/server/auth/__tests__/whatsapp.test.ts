import { describe, expect, it } from 'vitest';
import { abrirEnlace, correoDeWhatsapp, correoReal, esCorreoDeWhatsapp, sellarEnlace, telefonoDeCorreo } from '../whatsapp';

const S = 'un-secreto-de-prueba-largo-123';

describe('enlace de WhatsApp', () => {
  it('cifra y abre el teléfono y el nombre', () => {
    const t = sellarEnlace({ p: '+52 1 442 123 4567', n: 'Juan Pérez' }, S)!;
    expect(t).toMatch(/^[\w-]+$/);
    expect(t).not.toContain('4421234567');
    expect(abrirEnlace(t, S)).toEqual({ p: '5214421234567', n: 'Juan Pérez' });
  });

  it('cada enlace sale distinto pero abre la misma cuenta', () => {
    const a = sellarEnlace({ p: '524421234567' }, S)!;
    const b = sellarEnlace({ p: '524421234567' }, S)!;
    expect(a).not.toBe(b);
    expect(abrirEnlace(a, S)?.p).toBe(abrirEnlace(b, S)?.p);
  });

  it('rechaza un token alterado o de otro secreto', () => {
    const t = sellarEnlace({ p: '524421234567' }, S)!;
    const roto = t.slice(0, -2) + (t.endsWith('A') ? 'BB' : 'AA');
    expect(abrirEnlace(roto, S)).toBeNull();
    expect(abrirEnlace(t, 'otro-secreto-distinto-456')).toBeNull();
    expect(abrirEnlace('nada', S)).toBeNull();
  });

  it('sin secreto no hay enlace', () => {
    expect(sellarEnlace({ p: '524421234567' }, '')).toBeNull();
    expect(sellarEnlace({ p: '123' }, S)).toBeNull();
  });

  it('el correo de marcador no sirve como correo real', () => {
    const c = correoDeWhatsapp('52 442 123 4567');
    expect(esCorreoDeWhatsapp(c)).toBe(true);
    expect(telefonoDeCorreo(c)).toBe('524421234567');
    expect(correoReal(c)).toBeUndefined();
    expect(correoReal('ana@gmail.com')).toBe('ana@gmail.com');
    expect(telefonoDeCorreo('ana@gmail.com')).toBeNull();
  });
});
