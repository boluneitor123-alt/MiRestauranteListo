-- La migración anterior dejó fuera a quien contestó el diagnóstico, pensando que esa respuesta pudo dar los $250,000.
-- No puede: los topes que salen del diagnóstico son 40, 75, 175, 375 y 600 mil. Es la cifra de fábrica.
UPDATE "projects" SET "budgetCap" = 0 WHERE "budgetCap" = 250000 AND "budgetCapSetAt" IS NULL;
