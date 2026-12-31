# API de Gestión de Inventarios (`api-inventarios`)

API RESTful segura y escalable desarrollada con NestJS, Prisma y Supabase para el control de categorías, productos y movimientos de inventario (entradas y salidas) en bodega.

## Despliegue en Producción (Render)

* **URL Base de la API:** `https://api-inventarios-4dua.onrender.com`
* **Health Check:** `https://api-inventarios-4dua.onrender.com/health`
* **Documentación Swagger:** `https://api-inventarios-4dua.onrender.com/docs`

## Credenciales Iniciales de Prueba

* **Rol `ADMIN`:** `admin@inventarios.com` / `Admin1234!`
* **Rol `BODEGUERO`:** Registrable vía `POST /auth/register`

## Cómo ejecutar el proyecto en local

1. Copiar `.env.example` a `.env` y configurar las variables de entorno.
2. Instalar dependencias: `npm install --legacy-peer-deps`
3. Aplicar migraciones: `npx prisma migrate deploy`
4. Iniciar en desarrollo: `npm run start:dev`
5. Ejecutar pruebas unitarias y E2E: `npm test` y `npm run test:e2e`

## Endpoints Principales

* `GET /health` — Estado de salud del servicio y base de datos (público).
* `POST /auth/register` — Registro de usuario con rol `BODEGUERO` (público).
* `POST /auth/login` — Inicio de sesión y generación de token JWT (público).
* `GET /auth/me` — Perfil del usuario autenticado.
* `GET | POST | PATCH | DELETE /categorias` — Gestión de categorías (escritura solo `ADMIN`).
* `GET | POST | PATCH | DELETE /productos` — Gestión paginada de productos y filtros (escritura solo `ADMIN`).
* `GET | POST /movimientos` y `GET /productos/:id/movimientos` — Registro transaccional de entradas y salidas de stock (`ADMIN` y `BODEGUERO`).

## Integración App Móvil
* Cliente móvil desarrollado en Flutter (`0957499593-eng/inventarios_app`).

### Notas para Clientes Móviles (Flutter)

* Todas las respuestas paginadas siguen el formato estándar `{ data, meta }`.
* Enviar cabecera `Authorization: Bearer <accessToken>` en todas las rutas protegidas.
* Los códigos HTTP de error (`400`, `401`, `403`, `404`, `409`, `429`) devuelven `{ statusCode, message, error }` listos para mostrar en interfaz móvil.

## Equipo de Desarrollo

* **Arquitectura Backend, Prisma, Seguridad y Render:** Kristel (`krissmo`)
* **Pruebas de Integración Móvil y Documentación de Contrato:** Stefania (`0957499593-eng`)
