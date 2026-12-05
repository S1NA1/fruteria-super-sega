# Frutería Super SEGA

Catálogo web para un negocio real, con administración privada. Proyecto final desarrollado con **Node.js, Express 5, MySQL y mysql2**; interfaz adaptable en HTML, CSS y JavaScript. Colores: verde, rojo y morado.

## Enlaces

- Aplicación: https://fruteria-super-sega.vercel.app/
- Administración: https://fruteria-super-sega.vercel.app/admin/
- GitHub: https://github.com/S1NA1/fruteria-super-sega

## Funcionalidad

Catálogo público con 104 productos iniciales, búsqueda sin acentos, cuatro categorías, ofertas, ordenamiento por precio o nombre y fichas. Los precios aproximados solicitados para la entrega se muestran como **precios de referencia**. El administrador puede confirmar el precio real de cada producto.

El administrador inicia sesión y puede agregar, modificar o borrar productos y categorías; actualizar precio, oferta, unidad y disponibilidad; subir fotografías JPG/PNG/WebP de hasta 1 MB; modificar WhatsApp comercial, dirección y horario; cambiar su contraseña y cerrar sesión. Los cambios persisten en MySQL y se reflejan para todos los visitantes.

El catálogo permite consultar por WhatsApp a través del número comercial 476 232 80 60. No recibe pedidos ni pagos. No integra SICAR ni maneja cuatro niveles de precios.

## Base de datos

El 30 de noviembre el usuario indicó usar la conexión abierta en DBeaver. Se usa esa base alojada en Railway con **tablas separadas `sega_*`**. Las tablas `tb_*` del proyecto anterior se conservan intactas.

El esquema está en `database/schema.sql`: categorías, productos, negocio, administradores, sesiones, intentos de acceso e imágenes. `database/catalogo-inicial.json` contiene solo productos de referencia, sin contraseñas ni datos personales.

## Ejecutar localmente

Requiere Node.js 24 y una base MySQL disponible:

```bash
npm ci
cp .env.example .env
# Completar .env de forma privada con el acceso MySQL.
# Definir ADMIN_USER y ADMIN_PASSWORD (mínimo 12 caracteres).
npm run db:setup
# Opcional, solo en un catálogo vacío:
node --env-file=.env scripts/seed-catalog.js
npm start
```

Catálogo local: http://127.0.0.1:4320/ · Administración: http://127.0.0.1:4320/admin/

`db:setup` crea tablas si no existen y crea el administrador únicamente cuando no existe ninguno. Nunca restablece una contraseña existente. La carga inicial se niega a sobrescribir un catálogo con productos.

## Configuración privada

- `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`: conexión MySQL.
- `DB_SSL` y opcionalmente `DB_SSL_CA`: TLS con validación de certificado cuando el servidor lo soporta.
- `ADMIN_USER`, `ADMIN_PASSWORD`: creación inicial local, no se requieren en Vercel.
- `PUBLIC_URL`: origen público permitido para las escrituras en producción.
- `PORT`: puerto local, 4320 por defecto.

`.env`, `.env.local`, `.private/` y `.vercel/` están excluidos de Git. El acceso inicial del administrador se entrega mediante un archivo local privado. No adjuntarlo públicamente al proyecto ni a GitHub.

## Protección

Contraseñas con scrypt y sal aleatoria; sesiones opacas almacenadas como hash en MySQL; cookie HttpOnly, SameSite=Strict y Secure en producción; caducidad de 12 horas; comprobación de origen y token CSRF en escrituras; límite de intentos de login persistente; consultas parametrizadas; validaciones del servidor; protección de categorías referenciadas; validación de tamaño y formato de imágenes. Cambiar contraseña invalida todas las sesiones.

## API REST

| Método | Ruta | Acceso |
|---|---|---|
| GET | `/api/health` | Público; comprueba MySQL |
| GET | `/api/catalogo` | Público; productos, categorías, negocio |
| GET | `/api/imagenes/:id` | Público; imagen del producto |
| POST | `/api/auth/login` | Público; usuario y contraseña |
| GET | `/api/auth/session` | Sesión; usuario y token CSRF |
| POST | `/api/auth/logout` | Sesión y CSRF |
| POST | `/api/auth/password` | Sesión, CSRF y contraseña actual |
| POST | `/api/productos`, `/api/categorias`, `/api/imagenes` | Administrador y CSRF |
| PUT | `/api/productos/:id`, `/api/categorias/:id`, `/api/negocio` | Administrador y CSRF |
| DELETE | `/api/productos/:id`, `/api/categorias/:id` | Administrador y CSRF |

## Pruebas

```bash
npm run check
npm test
npm run test:integration
```

Las pruebas de integración necesitan `.env` y las credenciales del administrador. Crean y eliminan registros propios `QA`, comprueban CRUD, persistencia al reconectar, imágenes, restricciones y sesiones. No deben ejecutarse con cambios simultáneos sobre esos registros temporales.

## Publicación manual

La aplicación de integración automática de Vercel/GitHub no se instaló por decisión del usuario. Cada actualización se guarda en GitHub y se publica manualmente:

```bash
git status
git add .
git commit -m "Actualizar catálogo Super SEGA"
git push origin main
vercel deploy --prod
```

Configurar las variables de producción en el proyecto **fruteria-super-sega** de Vercel; MySQL permanece en Railway. Nunca subir el archivo `.env` al repositorio.

## Entrega y negocio

Consultar `docs/ENTREGA.txt`, `docs/MANUAL.md` y `docs/AVANCE.md`. El teléfono/nombre del encargado y la evaluación por el negocio deben ser reales y aportados por el responsable; el programa no puede sustituir esa evaluación. No se han inventado dirección, horario ni teléfono.

Fotografías de referencia: `docs/IMAGENES.md`. El logotipo es una propuesta del proyecto, no una marca oficial proporcionada por el negocio.

## Datos comerciales confirmados

WhatsApp: [476 232 80 60](https://wa.me/524762328060). Dirección: Blvd. Emiliano Zapata núm. 336, San Francisco del Rincón, Guanajuato. Horario: 7:00 a. m. a 9:00 p. m. Se conserva privado el número personal del encargado.

## Fotografías del catálogo

Los 104 productos tienen fotografías reales de referencia; algunas variedades comparten una foto de la misma familia. Se usan 81 imágenes verificadas de Wikimedia Commons. [Créditos de las fotografías](https://fruteria-super-sega.vercel.app/fotos.html). La foto de chile puya es representativa de chiles secos, no una identificación exacta de esa variedad.

## Recuperar una base MySQL nueva

La base anterior dejó de estar disponible. Crea una base MySQL persistente accesible desde Vercel y configura sus credenciales en `.env` privado. Ejecuta `npm run db:setup` y después `npm run db:restore`. El segundo comando solo actúa si la tabla de productos está vacía; restaura 104 productos, 4 categorías y el contacto comercial desde los respaldos versionados. Luego actualiza los secretos `DB_*` del proyecto en Vercel y publica manualmente. La contraseña inicial del administrador sigue en el archivo privado local; no se sube a GitHub.
