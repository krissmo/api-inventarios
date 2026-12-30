# API de Gestión de Inventarios (`api-inventarios`)

API RESTful segura y escalable desarrollada con NestJS, Prisma y Supabase para el control de categorías, productos y movimientos de inventario (entradas y salidas) en bodega.

## Cómo ejecutar el proyecto

1. Instalar dependencias:
   ```bash
   npm install
   ```
2. Iniciar en modo desarrollo:
   ```bash
   npm run start:dev
   ```
3. Ejecutar pruebas:
   ```bash
   npm run test:e2e
   ```

## Endpoints disponibles

| Método | Ruta | Descripción |
|---|---|---|
| `GET` | `/health` | Verifica el estado de salud del servicio (`status`, `servicio`, `timestamp`). |

## Mi API de Inventarios

* **Recursos principales:**
  * `categorias` (tabla maestra de clasificación de artículos)
  * `productos` (tabla maestra del catálogo y stock actual)
  * `movimientos` (tabla transaccional de entradas y salidas de bodega)

* **5 URLs REST de ejemplo:**
  * `GET /productos` — Lista los productos paginados y filtrados.
  * `POST /productos` — Crea un nuevo producto en el catálogo.
  * `GET /categorias/1` — Obtiene el detalle de una categoría por su ID.
  * `PATCH /categorias/1` — Actualiza los datos de una categoría existente.
  * `POST /movimientos` — Registra una entrada o salida de stock.

## Preguntas de la clase 1

1. **¿Qué es un framework y en qué se diferencia de una librería?**
   Un framework es una estructura completa que define la arquitectura y el flujo de la aplicación, mientras que una librería es un conjunto de funciones específicas que tú llamas cuando las necesitas.
2. **Menciona 2 criterios para elegir un framework.**
   El soporte activo y madurez de su ecosistema (documentación y comunidad), y la escalabilidad o estructura ordenada que ofrece para trabajar en equipo.
3. **¿Qué verbo HTTP usarías para crear, leer, actualizar y eliminar?**
   `POST` para crear, `GET` para leer, `PATCH` (o `PUT`) para actualizar y `DELETE` para eliminar.
4. **¿Qué significan los códigos 201, 404 y 400?**
   `201 Created` indica que un recurso se creó con éxito; `404 Not Found` que el recurso solicitado no existe; y `400 Bad Request` que los datos enviados por el cliente son inválidos.
5. **¿Qué hace cada una de estas piezas de NestJS: module, controller y service?**
   El `module` organiza y agrupa las piezas de una funcionalidad; el `controller` recibe las peticiones HTTP y devuelve respuestas; y el `service` contiene la lógica de negocio y el acceso a datos.
