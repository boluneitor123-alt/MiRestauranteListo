-- Respuestas que la persona escribe en "Tu tarea de hoy" de cada lección (Resumen de mi avance)
-- y la versión de la estructura de Mi Ruta con la que se guardaron las tareas completadas.
-- Aditiva: los proyectos que ya existen quedan en la estructura 1 y la app los migra al abrirlos.
ALTER TABLE "projects" ADD COLUMN "respuestas" JSONB NOT NULL DEFAULT '{}';
ALTER TABLE "projects" ADD COLUMN "estructura" INTEGER NOT NULL DEFAULT 1;
