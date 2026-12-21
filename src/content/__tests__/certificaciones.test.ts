import { describe, expect, it } from 'vitest';
import { CASOS, APROBAR_CON, decisionesDe } from '@/content/certificaciones';
import { ROUTE_MODULES } from '@/content/route';
import { importBackup, emptyProjectState } from '@/domain/projectState';

// Las de tipo de restaurante todavía no tienen casos: están en construcción.
const CURSOS = ROUTE_MODULES.filter((m) => m.course && !m.giro).map((m) => m.id);

describe('casos prácticos de las certificaciones', () => {
  it('cada certificación tiene sus casos y ningún caso es de un curso que no existe', () => {
    for (const id of CURSOS) expect(CASOS[id]?.length ?? 0).toBeGreaterThanOrEqual(4);
    for (const id of Object.keys(CASOS)) expect(CURSOS).toContain(id);
  });

  it('cada decisión tiene al menos 3 opciones y exactamente una correcta, con su consecuencia', () => {
    for (const id of CURSOS) {
      for (const caso of CASOS[id]) {
        expect(caso.titulo.trim()).not.toBe('');
        expect(caso.historia.trim()).not.toBe('');
        expect(caso.d.length).toBeGreaterThanOrEqual(2);
        for (const d of caso.d) {
          expect(d.o.length).toBeGreaterThanOrEqual(3);
          expect(d.o.filter((o) => o.bien)).toHaveLength(1);
          for (const o of d.o) expect(o.r.trim()).not.toBe('');
        }
      }
    }
  });

  it('se aprueba con 80% y el total de decisiones sale de los casos', () => {
    expect(APROBAR_CON).toBe(0.8);
    expect(decisionesDe('ventas')).toBe(CASOS.ventas.reduce((a, c) => a + c.d.length, 0));
    expect(decisionesDe('no-existe')).toBe(0);
  });
});

describe('certificados guardados en el proyecto', () => {
  it('se conservan los válidos y se descartan los que no tienen folio', () => {
    const raw = {
      ...emptyProjectState(),
      certificados: {
        ventas: { fecha: '2026-12-17T10:00:00.000Z', folio: 'MRL-VEN-AB12', aciertos: 11, total: 12 },
        maps: { fecha: '2026-12-17', aciertos: 3 },
      },
    };
    const s = importBackup(raw);
    expect(s.certificados.ventas.folio).toBe('MRL-VEN-AB12');
    expect(s.certificados.maps).toBeUndefined();
  });
});
