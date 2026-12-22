-- Lo que tiene para invertir ya no nace en $250,000: 0 quiere decir «Falta información».
ALTER TABLE "projects" ALTER COLUMN "budgetCap" SET DEFAULT 0;
-- Sólo a quien trae la cifra de fábrica y nunca dijo la suya (ni en Presupuesto ni en el diagnóstico).
UPDATE "projects" SET "budgetCap" = 0
WHERE "budgetCap" = 250000 AND "budgetCapSetAt" IS NULL AND NOT ("answers"::jsonb ? 'presupuesto');
