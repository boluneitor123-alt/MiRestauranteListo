import { describe, expect, it } from 'vitest';
import { armarRetomar } from '../retomar';

const e = (name: string, props: Record<string, unknown> = {}) => ({ name, props });

describe('dónde se quedó', () => {
  it('vio el video completo: va a su tarea', () => {
    expect(armarRetomar([e('VideoTerminado', { leccion: 'a0' }), e('LeccionAbierta', { leccion: 'a0' }), e('RecorridoTerminado')])).toEqual({
      recorrido: true, leccion: 'a0', videoVisto: true, segundo: 0,
    });
  });
  it('lo dejó a medias: sigue en ese segundo, el de esa lección', () => {
    const r = armarRetomar([e('VideoAvance', { leccion: 'a1', segundo: 41 }), e('LeccionAbierta', { leccion: 'a1' }), e('VideoTerminado', { leccion: 'a0' }), e('LeccionAbierta', { leccion: 'a0' })]);
    expect(r).toMatchObject({ leccion: 'a1', videoVisto: false, segundo: 41, recorrido: false });
  });
  it('sólo vio el recorrido', () => {
    expect(armarRetomar([e('RecorridoTerminado', { empezo: false })])).toMatchObject({ recorrido: true, leccion: null });
  });
});
