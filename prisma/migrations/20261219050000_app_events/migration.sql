-- Eventos del sitio y de la app del curso, para el embudo y la activación del panel.
-- Aditiva: tabla nueva, no toca las existentes.
CREATE TABLE "app_events" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "userId" TEXT,
    "deviceId" TEXT,
    "path" TEXT,
    "source" TEXT,
    "props" JSONB NOT NULL DEFAULT '{}',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "app_events_pkey" PRIMARY KEY ("id")
);
CREATE INDEX "app_events_createdAt_idx" ON "app_events"("createdAt");
CREATE INDEX "app_events_userId_createdAt_idx" ON "app_events"("userId", "createdAt");
CREATE INDEX "app_events_name_createdAt_idx" ON "app_events"("name", "createdAt");
