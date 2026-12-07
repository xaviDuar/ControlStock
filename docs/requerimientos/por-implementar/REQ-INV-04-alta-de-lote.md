# REQ-INV-04 — Alta de lote desde Inventario

**Mockup:** Frame del formulario de alta de lote en [`docs/pantallas.pen`](../../pantallas.pen) — frame y nodo a confirmar (ver Decisión #1).
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md), [`seleccioncondicion.md`](../../specs/por-aprobar/seleccioncondicion.md), [`previewfecha.md`](../../specs/por-aprobar/previewfecha.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/api/client.js`, `src/backend/Inventory/api.py`, `src/backend/Inventory/serializers.py`, `src/backend/Inventory/models.py`, `src/frontend/src/index.css`.

---

## 1. Objetivo

Que desde la pantalla de Inventario se pueda dar de alta un lote de producto —lo que entra al local— con su fecha de apertura, su cantidad y su condición de conservación, viendo la fecha de vencimiento calculada antes de guardar, sin salir de la pantalla.

## 2. Estado actual

- La pantalla de inventario no tiene alta: solo lista lotes.
- El alta de lotes hoy se hace por el panel de admin de Django ([`administrador.md`](../../specs/por-aprobar/administrador.md)).
- El modelo `Producto` ya tiene los campos del lote: `id_tipo_producto`, `id_condicion`, `fecha_elaboracion`, `fecha_vencimiento`, `cantidad`, `unidad_medida` (nuevo, ver [`REQ-INV-01`](./REQ-INV-01-listado-de-lotes.md)), `costo_unitario`, `proveedor`.
- No existe endpoint de creación por API: `ProductoViewSet` es de solo lectura.
- El mockup del formulario está en [`docs/pantallas.pen`](../../pantallas.pen) pero su frame aún no está confirmado (ver Decisión #1).

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Botón "+ agregar lote" | Abre el formulario de alta en la pantalla de inventario | **Nuevo** |
| Formulario de alta | Pide los datos del lote (campos abajo) | **Nuevo** |
| Campo Producto | Selector del tipo de producto | **Nuevo** |
| Campo Condición | Selector de la condición de conservación aplicable al producto | **Nuevo** |
| Campo Fecha de apertura | Fecha de elaboración/apertura del lote (calendario) | **Nuevo** |
| Campo Vencimiento | Fecha calculada automáticamente, solo lectura ([`REQ-INV-05`](./REQ-INV-05-vencimiento-calculado.md)) | **Nuevo** |
| Campo Cantidad | Cantidad del lote que entra | **Nuevo** |
| Campo Medición | Unidad de medida (kg, un, l…) | **Nuevo** |
| Campos Costo y Proveedor | Si el formulario los pide, se cargan como datos del lote | **Nuevo** (a confirmar) |
| Acción Guardar | Persiste el lote y lo muestra en el listado | **Nuevo** |
| Endpoint de creación | `POST /api/productos/` con autenticación | **Nuevo** |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-4.1 | El botón "+ agregar lote" de `/inventario` abre el formulario de alta sin salir de la pantalla. |
| RF-4.2 | El formulario pide: producto, condición de conservación, fecha de apertura, cantidad y unidad de medida; el vencimiento se calcula solo ([`REQ-INV-05`](./REQ-INV-05-vencimiento-calculado.md)). |
| RF-4.3 | El selector de condición lista las condiciones del producto elegido, agrupadas por método de conservación, con la primera preseleccionada. |
| RF-4.4 | Al guardar, el sistema crea el lote con sus datos y lo agrega al listado de `/inventario`. |
| RF-4.5 | El backend expone un endpoint de creación (`POST /api/productos/`) con autenticación por token; el vencimiento se calcula y persiste en `Producto.save()`. |
| RF-4.6 | Los campos obligatorios (producto, condición, fecha de apertura, cantidad y medición) se validan antes de guardar: sin completarlos no se crea el lote y se indica qué falta. |
| RF-4.7 | La cantidad debe ser un número mayor a cero; con otro valor se pide una cantidad válida. |
| RF-4.8 | Al guardar con éxito se confirma la operación y el formulario queda listo para otra carga (o se cierra, según el mockup). |
| RF-4.9 | Si el producto elegido no tiene condiciones de vencimiento, se avisa y no se permite guardar sin condición. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-5.1 | El formulario sigue el diseño del mockup (campos, etiquetas, orden y botones). |
| RNF-5.2 | El botón "+ agregar lote" usa el estilo del mockup (borde de acento, ícono más) y está alineado con la barra de búsqueda. |
| RNF-5.3 | La fecha de apertura se ingresa con calendario y se muestra en formato `dd/mm/aaaa`. |
| RNF-5.4 | El campo Vencimiento se muestra en modo solo lectura, junto al dato calculado. |
| RNF-5.5 | Los mensajes de validación aparecen junto al campo que falta o con un aviso general, sin recargar la página. |

## 6. Casos de uso

### UC-4.1 — Dar de alta un lote que entra al local

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Registrar un lote que entra al local con su fecha de apertura y cantidad |
| **Precondiciones** | Sesión iniciada; hay tipos de producto con condiciones cargadas |
| **Disparador** | El usuario pulsa el botón "+ agregar lote" en `/inventario` |

**Flujo principal**

1. El usuario pulsa "+ agregar lote".
2. Se abre el formulario de alta.
3. Elige el producto y el sistema muestra sus condiciones de conservación.
4. Elige la condición y carga la fecha de apertura.
5. Ve la fecha de vencimiento calculada al instante ([`REQ-INV-05`](./REQ-INV-05-vencimiento-calculado.md)).
6. Carga la cantidad y la unidad de medida.
7. Confirma (Guardar).
8. El sistema crea el lote, lo muestra en el listado y actualiza el contador.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 6a | Confirma con campos obligatorios vacíos | Se indica qué falta; no se crea el lote. |
| 6b | La cantidad es cero, negativa o no numérica | Se pide una cantidad válida; no se crea el lote. |
| 3a | El producto no tiene condiciones de vencimiento | Se avisa y no se permite guardar sin condición. |
| 5a | La condición es de fecha de proveedor | El vencimiento no se calcula; queda sin fecha (definición pendiente del proveedor). |
| 7a | La API responde con error | Se muestra el error y se conservan los datos cargados en el formulario. |

**Postcondiciones:** el lote queda registrado con sus datos y su vencimiento calculado, y aparece en el listado de `/inventario`.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-4.1 | **Given** un usuario en `/inventario`, **when** pulsa "+ agregar lote", **then** se abre el formulario de alta con sus campos. |
| CA-4.2 | **Given** el formulario abierto, **when** elige un producto, **then** se listan las condiciones de conservación de ese producto. |
| CA-4.3 | **Given** un formulario completo y válido, **when** pulsa Guardar, **then** se crea el lote y aparece en el listado con el contador actualizado. |
| CA-4.4 | **Given** un formulario con campos obligatorios vacíos, **when** pulsa Guardar, **then** se indica qué falta y no se crea el lote. |
| CA-4.5 | **Given** una cantidad inválida (cero, negativa o no numérica), **when** pulsa Guardar, **then** se pide una cantidad válida y no se crea el lote. |
| CA-4.6 | **Given** un producto sin condiciones de vencimiento, **when** lo elige, **then** se avisa que no hay condiciones y no se permite guardar sin condición. |
| CA-4.7 | **Given** un error de la API al guardar, **when** ocurre el fallo, **then** se muestra el error y los datos del formulario se conservan. |

## 8. Fuera de alcance

- Editar o eliminar lotes desde la pantalla (la gestión es por admin, ver [`administrador.md`](../../specs/por-aprobar/administrador.md)).
- Crear tipos de producto o condiciones nuevas desde el formulario.
- Cálculo de costos, precios o existencias totales por producto.
- Subir fotos o archivos del lote.
- Alta múltiple o carga por lista.

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Campos exactos del formulario | **Pendiente (usuario):** los campos listados surgen del modelo y de lo descripto; hay que confirmarlos contra el frame del formulario en [`docs/pantallas.pen`](../../pantallas.pen) (frame y nodo sin confirmar). |
| 2 | Alta desde la pantalla | **Confirmado (usuario):** "desde esa ventana podés agregar productos". |
| 3 | Vencimiento en el alta | **Confirmado (usuario):** la fecha de vencimiento se calcula sola; se resuelve en [`REQ-INV-05`](./REQ-INV-05-vencimiento-calculado.md). |
| 4 | Condición en el alta | **Decisión (mi llamada):** la condición de conservación se elige en el formulario porque sin ella no hay vencimiento calculable. |
| 5 | Endpoint de creación | **Decisión (mi llamada):** se agrega `POST /api/productos/` con las mismas validaciones del modelo; el cálculo del vencimiento queda en `Producto.save()`. |
| 6 | Costo y proveedor | **Decisión (mi llamada):** quedan como campos opcionales del formulario salvo que el mockup diga otra cosa (ver Decisión #1). |
