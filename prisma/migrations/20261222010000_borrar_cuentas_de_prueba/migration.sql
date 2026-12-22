-- Borra las 5 cuentas creadas el 21 dic 2026 al probar los eventos de Meta (pedido por el dueño).
-- Los números 200 000 00xx no son de nadie. Sus sesiones y proyectos se van en cascada.
DELETE FROM "users"
WHERE "role" = 'owner'
  AND "email" IN (
    '522000000001@wa.mirestaurantelisto.com',
    '522000000002@wa.mirestaurantelisto.com',
    '522000000003@wa.mirestaurantelisto.com',
    '522000000004@wa.mirestaurantelisto.com',
    '522000000005@wa.mirestaurantelisto.com'
  )
  AND NOT EXISTS (SELECT 1 FROM "licenses" l WHERE l."userId" = "users"."id");
