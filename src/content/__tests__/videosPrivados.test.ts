import { existsSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { VIDEOS, VIDEOS_PRIVADOS } from '@/content/videos';
import { LESSONS } from '@/content/lessons';

describe('videos de las lecciones', () => {
  it('cada video público apunta a una lección y a un archivo de public/', () => {
    for (const [titulo, v] of Object.entries(VIDEOS)) {
      expect(LESSONS[titulo], titulo).toBeTruthy();
      expect(existsSync(path.join('public', v.src)), v.src).toBe(true);
      expect(existsSync(path.join('public', v.poster)), v.poster).toBe(true);
    }
  });

  it('cada video privado apunta a una lección y a un archivo de contenido-privado/, nunca a public/', () => {
    for (const [titulo, v] of Object.entries(VIDEOS_PRIVADOS)) {
      expect(LESSONS[titulo], titulo).toBeTruthy();
      expect(VIDEOS[titulo], `${titulo} no puede ser público y privado a la vez`).toBeUndefined();
      for (const p of [v.privado, v.portadaPrivada]) {
        const nombre = p.replace(/^lecciones\//, '');
        expect(existsSync(path.join('contenido-privado', 'videos', nombre)), p).toBe(true);
        expect(existsSync(path.join('public', 'video', 'lecciones', nombre)), `${p} no debe estar en public/`).toBe(false);
      }
    }
  });
});
