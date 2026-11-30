# Modelo MySQL implementado

Esquema ejecutable: `database/schema.sql`. Todas las tablas usan InnoDB y nombres `sega_*` dentro de la base elegida por el usuario en DBeaver. No se modifican tablas `tb_*` del catálogo anterior.

- **sega_categories**: nombre único, descripción. Una categoría tiene muchos productos.
- **sega_products**: categoría foránea, nombre, descripción, imagen, unidad, precio decimal nullable, oferta nullable, disponibilidad, indicador de precio confirmado y fecha de actualización. Precios positivos; oferta menor que precio normal; el servidor valida y MySQL impone restricciones.
- **sega_business**: un registro con nombre, WhatsApp comercial, dirección, horario y fecha de actualización.
- **sega_admins**: usuario único, hash scrypt de contraseña, activo y creación.
- **sega_sessions**: hash del token opaco, administrador foráneo, token CSRF y caducidad.
- **sega_login_attempts**: contador temporal para limitar intentos por usuario, sin registrar contraseñas.
- **sega_product_images**: UUID, tipo de imagen, bytes y fecha. Las fotos propias sobreviven a reinicios y despliegues.

No hay carrito, pedidos, pagos, cuentas de clientes, integración SICAR ni tabla separada de ofertas. El catálogo mantiene un solo precio de menudeo por producto.

## Relaciones

```mermaid
erDiagram
  sega_categories ||--o{ sega_products : agrupa
  sega_admins ||--o{ sega_sessions : inicia
```

La categoría no se puede borrar si contiene productos. Las sesiones se eliminan al borrar su administrador y se invalidan todas al cambiar su contraseña. Las imágenes se sirven mediante una ruta controlada por UUID.
