-- Precio especial para quien paga mientras corre su prueba gratis. 0 = sin oferta.
ALTER TABLE "admin_settings" ADD COLUMN "trialPrice" DOUBLE PRECISION NOT NULL DEFAULT 1450;
