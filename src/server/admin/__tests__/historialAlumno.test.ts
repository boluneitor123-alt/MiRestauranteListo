import { describe, expect, it } from 'vitest';
import { armarHistorial, describir, resumirPerfil, tiemposPorEvento } from '../historialAlumno';
import { NOMBRE_GENERICO, numerar } from '../nombresAlumno';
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

describe('tiempo en pantalla y clics', () => {
  const s = (n: number) => n * 1000;
  const ruta = { name: 'PantallaAbierta', props: { pantalla: 'ruta' }, createdAt: s(100) };
  const lec = { name: 'LeccionAbierta', props: { leccion: k0 }, createdAt: s(110) };

  it('sin medición, calcula hasta el siguiente movimiento y corta en 30 min', () => {
    const fin = { name: 'VideoTerminado', props: { leccion: k0 }, createdAt: s(410) };
    const otroDia = { name: 'AppAbierta', props: {}, createdAt: s(90_000) };
    const t = tiemposPorEvento([otroDia, fin, lec, ruta]);
    expect(t.get(ruta)).toMatchObject({ segundos: 10, aprox: true });
    expect(t.get(lec)).toMatchObject({ segundos: 300, aprox: true });
  });

  it('con medición manda lo medido: suma sus tramos y no cuenta el rato fuera de la app', () => {
    const tramo = (segundos: number, fin: number) => ({ name: 'TiempoEnPantalla', props: { pantalla: `leccion:${k0}`, segundos }, createdAt: s(fin) });
    const eventos = [ruta, lec, tramo(20, 130), tramo(30, 600), { name: 'Clic', props: { boton: 'Guardar y terminar' }, createdAt: s(599) }];
    expect(tiemposPorEvento(eventos).get(lec)).toMatchObject({ segundos: 50, aprox: false });
    expect(resumirPerfil(eventos)).toMatchObject({ segundos: 60, visitas: 1, clics: 1 });
    const h = armarHistorial({ eventos, hechas: [] });
    expect(h[0]).toMatchObject({ que: 'Tocó «Guardar y terminar»', clic: true });
    expect(h.some((p) => p.que.includes('TiempoEnPantalla'))).toBe(false);
  });
});

describe('Alumno N', () => {
  it('numera por orden de registro, respeta el nombre propio y no se recorre', () => {
    const nombre = numerar([{ id: 'a' }, { id: 'b' }, { id: 'c' }]);
    expect(nombre({ id: 'a', name: NOMBRE_GENERICO })).toBe('Alumno 1');
    expect(nombre({ id: 'b', name: 'Lupita' })).toBe('Lupita');
    expect(nombre({ id: 'c', name: NOMBRE_GENERICO })).toBe('Alumno 3');
  });
});
