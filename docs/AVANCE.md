# Avance — 30 de noviembre de 2026

El usuario solicitó completar el proyecto hoy, autorizó usar la conexión de MySQL abierta en DBeaver, pidió muchos más productos y aceptó precios aproximados. Autorizó explícitamente guardar las credenciales de esa conexión como secretos de fruteria-super-sega en Vercel.

## Implementado y probado

- [x] Diseño verde, rojo y morado, adaptable a móvil y escritorio.
- [x] Node.js + ExpressJS + mysql2 y esquema MySQL real.
- [x] Tablas exclusivas sega_* en la base autorizada; tablas tb_* conservadas.
- [x] 34 productos y 4 categorías, con precios aproximados marcados como referencia.
- [x] Catálogo, búsqueda sin acentos, filtros, ordenamiento, ofertas y fichas.
- [x] Acceso privado del administrador y sesiones persistidas en MySQL.
- [x] CRUD de productos y categorías, ofertas, disponibilidad y datos del negocio.
- [x] Fotos propias persistentes en MySQL y opción de confirmar el precio real.
- [x] Cambio de contraseña, cierre de sesión y protección de escrituras.
- [x] Esquema SQL, catálogo inicial, manual de uso y texto de entrega.
- [x] npm run check y npm test: 3 pruebas correctas.
- [x] npm run test:integration: flujo MySQL correcto, con limpieza de registros de prueba.
- [x] Navegador: búsqueda, pantalla de acceso privado y ancho móvil de 390 px sin desbordamiento.
- [x] Versión subida a GitHub y publicada manualmente en Vercel.
- [x] Producción verificada: MySQL conectado, 34 productos, 4 categorías, login/logout correctos, cookie Secure/HttpOnly y bloqueo de escrituras anónimas.
- [x] .env y archivo privado de acceso no accesibles por HTTP (404).

## Comprobaciones MySQL

Login correcto/incorrecto, cookie privada, rechazo sin sesión y sin CSRF, rechazo de categorías duplicadas y ofertas inválidas, creación/edición/borrado, protección de relaciones, persistencia después de cerrar y reabrir conexiones, subida y lectura de imagen, actualización de datos del negocio y cierre de sesión. Se usó el administrador existente. No se creó una cuenta adicional de prueba.

## Información pendiente del usuario/negocio

Nombre y teléfono del encargado para la entrega, WhatsApp comercial público, dirección, horario, nombre del alumno/integrantes y evaluación real del encargado. Precios y disponibilidad iniciales deben ser revisados por el negocio. No inventar datos ni afirmar que la evaluación ya ocurrió.

## Enlaces

- https://fruteria-super-sega.vercel.app/
- https://fruteria-super-sega.vercel.app/admin/
- https://github.com/S1NA1/fruteria-super-sega

## Publicación y acceso

Publicación manual elegida por el usuario. No instalar integración automática GitHub/Vercel. Las credenciales de conexión están en .env local y se guardan como secretos en Vercel; el acceso inicial del administrador está en .private/ACCESO-ADMIN.txt (excluido de Git y del despliegue).

La captura más reciente muestra entrega el 1 de diciembre de 2026 a las 08:00 (America/Mexico_City), reemplazando la fecha anterior del 2 de diciembre.

## Publicación verificada

Despliegue: https://fruteria-super-sega-qhtzpt2f6-edwinsinaisegovianogarcia-3649.vercel.app
Alias principal: https://fruteria-super-sega.vercel.app/
La publicación se completó con la CLI oficial 48.12.1 después de cancelar el intento detenido de la CLI 68.

## Fotografías — actualización

Se asignaron fotos reales a los 104 productos. MySQL confirmó 104/104 rutas bajo `fotos/`. Son 81 fotografías verificadas de Wikimedia Commons, con página pública de créditos en `/fotos.html`. Algunas variantes comparten foto representativa; el chile puya utiliza foto de conjunto de chiles secos. `npm run check` y `npm test` correctos. Pendiente: comprobar el despliegue final tras publicarlo.
