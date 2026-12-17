import { describe, expect, it } from 'vitest';
import { avanceDelPlan, metaDePlatillos } from '../avancePlan';
import { emptyProjectState } from '../projectState';
import { ROUTE_MODULES } from '@/content/route';

describe('avanceDelPlan', () => {
  it('la meta de platillos sale del título de la lección de costeo', () => {
    const titulo = ROUTE_MODULES.find((m) => m.id === 'costeo')!.tasks[0].title;
    expect(titulo).toContain(String(metaDePlatillos()));
  });

  it('un proyecto vacío arranca en cero, con seis secciones', () => {
    const { secciones, pct } = avanceDelPlan(emptyProjectState());
    expect(secciones).toHaveLength(6);
    expect(pct).toBe(0);
  });

  it('las respuestas de Concepto llenan la sección 1', () => {
    const s = emptyProjectState({ respuestas: { concepto0: 'Tacos de guisado para llevar', concepto1: 'Oficinistas' } });
    const uno = avanceDelPlan(s).secciones[0];
    expect(uno.lleno).toBeCloseTo(2 / 3);
    expect(uno.destino).toEqual({ tab: 'ruta', module: 'concepto', task: 'concepto2' });
  });

  it('la fecha de apertura llena la sección 6', () => {
    const base = emptyProjectState();
    const s = emptyProjectState({ project: { ...base.project, openDate: '2027-03-01' } });
    expect(avanceDelPlan(s).secciones[5].lleno).toBe(1);
  });
});
