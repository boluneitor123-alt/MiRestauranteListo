import { describe, expect, it } from 'vitest';
import { armarHistorial, describir } from '../historialAlumno';
import { CATS, taskKey } from '@/content/route';

const k0 = taskKey(CATS[0].id, 0);
const titulo0 = `${CATS[0].tasks[0].t} (${CATS[0].name})`;

describe('historial del alumno', () => {
  it('pone nombre a la lección en vez de la llave', () => {
    expect(describir('LeccionAbierta', { leccion: k0 })).toEqual({ que: 'Abrió una lección', detalle: titulo0 });
  });

  it('nombra la pestaña y deja fuera el panel', () => {
    expect(describir('PantallaAbierta', { pantalla: 'numeros' })?.que).toBe('Abrió Mis números');
    expect(describir('PageView', {}, '/admin')).toBeNull();
    expect(describir('PageView', {}, '/')?.que).toBe('Visitó la página principal');
  });

  it('ordena del más reciente, junta repetidos y no duplica la lección terminada', () => {
    const h = armarHistorial({
      eventos: [
        { name: 'PantallaAbierta', props: { pantalla: 'ruta' }, createdAt: 3000 },
        { name: 'PantallaAbierta', props: { pantalla: 'ruta' }, createdAt: 2000 },
        { name: 'LeccionTerminada', props: { leccion: k0 }, createdAt: 1000 },
      ],
      hechas: [{ taskKey: k0, doneAt: 1001 }],
      compra: { createdAt: 4000, amount: 2450, cortesia: false },
    });
    expect(h.map((p) => p.que)).toEqual(['Compró el curso completo', 'Abrió Mi ruta', 'Terminó una lección']);
    expect(h[1].veces).toBe(2);
    expect(h[0].detalle).toBe('$2,450');
  });

  it('añade las lecciones marcadas antes de que existiera la medición', () => {
    const h = armarHistorial({ eventos: [], hechas: [{ taskKey: k0, doneAt: 5 }] });
    expect(h).toEqual([{ cuando: 5, que: 'Marcó como hecha', detalle: titulo0 }]);
  });
});
