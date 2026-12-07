# REQ-INV-01 — Listado de lotes en Inventario

**Mockup:** Frames "Inventario" (`pfMqI`) e "Inventario — Sin lotes cargados" (`z7C9Md`) de [`docs/pantallas.pen`](../../pantallas.pen).
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/ProductosPage.jsx`, `src/frontend/src/api/client.js`, `src/frontend/src/index.css`, `src/backend/Inventory/models.py`, `src/backend/Inventory/migrations/`.

---

## 1. Objetivo

Que la pantalla de Inventario (`/inventario`) muestre los lotes de producto que hay en el local —uno por fila— con su condición de conservación, su duración, las fechas de elaboración y vencimiento, la cantidad, la unidad de medida y el estado de alerta; junto con el contador de lotes y los estados de carga, vacío y error. Es la pantalla base sobre la que se apoyan los demás requerimientos de inventario.

## 2. Estado actual

- `/inventario` renderiza `InventoryPage.jsx`, que hoy muestra el catálogo de **tipos** de producto (columnas Refrigerado, Congelado, Bodega, Toppinera y Obs.) con `fetchTipos()`.
- El listado de **lotes** existe pero vive en `/productos` (`ProductosPage.jsx`) con columnas Producto, Condición, Elaboración, Vencimiento, Cantidad, Costo y Proveedor, más buscador, estado vacío y contador "N lote(s) de producto".
- La inversión de nombres entre rutas y contenidos ya quedó documentada en las "Limitaciones conocidas" de [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md).
- Los datos salen de `GET /api/productos/` (`ProductoViewSet` de solo lectura + `ProductoSerializer` con `condicion` anidada) con autenticación por token.
- El modelo `Producto` no tiene campo de unidad de medida (`unidad_medida` pendiente).
- La columna Alerta no existe.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Título "Inventario" | Encabezado de `/inventario` | Se mantiene |
| Tabla de lotes | Una fila por lote con columnas Producto, Condición, Duración, Elaboración, Vencimiento, Cantidad, Medición y Alerta | **Nuevo** |
| Columna Condición | Método de conservación del lote (Refrigerado, Bodega, Congelado, Toppinera…) | **Cambia** (hoy muestra método y duración juntos) |
| Columna Duración | Duración de la condición (ej. "11 d", "30 d", "Fin del día") | **Nuevo** |
| Columna Medición | Unidad de medida del lote (kg, un, l…) | **Nuevo** |
| Columna Alerta | Palabra con color según el estado del vencimiento (contenido según [`REQ-INV-02`](./REQ-INV-02-alerta-de-vencimiento.md)) | **Nuevo** |
| Columnas Costo y Proveedor | Dejan de mostrarse en esta tabla | **Se elimina** |
| Contador "N lote(s) de producto" | Al final del listado | Se mantiene (pasa a `/inventario`) |
| Estado vacío | Tarjeta "No hay productos cargados. Los lotes que registres van a aparecer acá." | **Cambia** (texto del mockup) |
| "Cargando..." y caja de error | Durante la carga y ante fallos de la API | Se mantiene |
| Tabla de tipos de producto | Sale de `/inventario` y pasa a `/productos` | **Cambia** (se intercambian las pantallas) |
| Campo `unidad_medida` en `Producto` | Nuevo campo del modelo, con migración | **Nuevo** |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-1.1 | `/inventario` muestra la lista de lotes en formato tabla, una fila por lote, con las columnas Producto, Condición, Duración, Elaboración, Vencimiento, Cantidad, Medición y Alerta. |
| RF-1.2 | Cada fila muestra los datos del lote: nombre del producto, método de conservación, duración de la condición, fecha de elaboración, fecha de vencimiento, cantidad, unidad de medida y alerta de vencimiento. |
| RF-1.3 | El listado se obtiene de `GET /api/productos/` con autenticación por token y se muestra completo, sin paginación. |
| RF-1.4 | Al final del listado se muestra el contador "N lote(s) de producto" con la cantidad de lotes mostrados. |
| RF-1.5 | Si no hay lotes cargados se muestra la tarjeta vacía del mockup, sin tabla. |
| RF-1.6 | Mientras la API responde se muestra "Cargando..."; si la llamada falla se muestra una caja de error con el mensaje. |
| RF-1.7 | Los campos sin valor (fecha de vencimiento, unidad de medida) se muestran como "—". |
| RF-1.8 | El modelo `Producto` incorpora el campo `unidad_medida` (con su migración), que alimenta la columna Medición. |
| RF-1.9 | El catálogo de tipos de producto deja de mostrarse en `/inventario` y pasa a `/productos`, alineando ruta y contenido. |
| RF-1.10 | La columna Alerta se muestra desde este listado, pero sus reglas y colores se definen en [`REQ-INV-02`](./REQ-INV-02-alerta-de-vencimiento.md). |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-1.1 | La tabla sigue el diseño del mockup: filas con fondo de tarjeta y borde, encabezado de columna con borde inferior y alineación por columnas. |
| RNF-1.2 | Tipografías, colores y espaciados según el frame "Inventario" del diseño (fuentes y textos secundarios del sistema). |
| RNF-1.3 | Las fechas se muestran en formato `dd/mm/aaaa` (locale `es-ar`). |
| RNF-1.4 | El contador se muestra en texto secundario y tamaño pequeño, al pie del listado. |
| RNF-1.5 | La lista se renderiza completa: sin paginación, ordenamiento ni scroll virtual por ahora. |
| RNF-1.6 | La pantalla conserva el ancho y el comportamiento del resto de las pantallas internas (Navbar + contenido). |

## 6. Casos de uso

### UC-1.1 — Ver el inventario del local

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Consultar los lotes que hay en el local, sus cantidades y su estado de vencimiento |
| **Precondiciones** | Sesión iniciada; existen lotes cargados |
| **Disparador** | El usuario entra a `/inventario` desde el Navbar o un atajo de la portada |

**Flujo principal**

1. El usuario entra a `/inventario`.
2. La pantalla muestra "Cargando..." mientras consulta `GET /api/productos/`.
3. La API devuelve la lista de lotes.
4. La pantalla muestra la tabla con una fila por lote y sus columnas.
5. Al final del listado se muestra el contador "N lote(s) de producto".
6. El usuario lee la información.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 4a | No hay lotes cargados | Se muestra la tarjeta "No hay productos cargados. Los lotes que registres van a aparecer acá." y no hay tabla. |
| 4b | La API responde con error, la sesión expiró o no hay red | Se muestra una caja de error con el mensaje y no se muestra la tabla. |
| 4c | Un lote no tiene fecha de vencimiento y/o unidad de medida | Las celdas correspondientes muestran "—". |
| 6a | La sesión expiró al entrar | La ruta protegida redirige a la portada (comportamiento existente, se mantiene). |

**Postcondiciones:** el usuario conoce los lotes del local, sus cantidades y su estado de vencimiento. La pantalla no modifica datos.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-1.1 | **Given** un usuario con sesión y lotes cargados, **when** entra a `/inventario`, **then** ve la tabla con las columnas Producto, Condición, Duración, Elaboración, Vencimiento, Cantidad, Medición y Alerta y una fila por lote. |
| CA-1.2 | **Given** el listado cargado, **when** el usuario observa el final de la lista, **then** ve "N lote(s) de producto" coincidente con la cantidad de filas mostradas. |
| CA-1.3 | **Given** un inventario sin lotes, **when** el usuario entra a `/inventario`, **then** ve la tarjeta "No hay productos cargados. Los lotes que registres van a aparecer acá." sin tabla. |
| CA-1.4 | **Given** la consulta a la API en curso, **when** todavía no respondió, **then** ve el texto "Cargando...". |
| CA-1.5 | **Given** un fallo de la API o de red, **when** se produce el error, **then** ve una caja de error con el mensaje devuelto y no se muestra la tabla. |
| CA-1.6 | **Given** un lote sin `fecha_vencimiento` o sin `unidad_medida`, **when** se renderiza su fila, **then** las celdas correspondientes muestran "—". |
| CA-1.7 | **Given** un lote con unidad de medida cargada, **when** se renderiza su fila, **then** la columna Medición muestra el valor (ej. "kg"). |
| CA-1.8 | **Given** el catálogo de tipos de producto, **when** el usuario entra a `/productos`, **then** ve el catálogo de tipos reubicado y en `/inventario` ya no aparece. |

## 8. Fuera de alcance

- Reglas y colores de la Alerta ([`REQ-INV-02`](./REQ-INV-02-alerta-de-vencimiento.md)).
- Búsqueda y limpieza de filtros ([`REQ-INV-03`](./REQ-INV-03-busqueda-y-limpieza.md)).
- Alta de lotes ([`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md)) y cálculo del vencimiento ([`REQ-INV-05`](./REQ-INV-05-vencimiento-calculado.md)).
- Identidad de lotes y cantidades ([`REQ-INV-06`](./REQ-INV-06-lotes-independientes.md)).
- Agregar lotes al carrito de rótulos ([`REQ-INV-07`](./REQ-INV-07-lote-al-carrito-de-rotulos.md)).
- Paginación, ordenamiento, edición y borrado de lotes (la gestión de datos es por admin).
- Cambios en el contenido del catálogo de tipos de producto (solo se reubica de pantalla).
- Mostrar Costo y Proveedor en esta tabla (los datos siguen disponibles en la API).

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Pantalla y ruta | El listado de lotes se implementa en `/inventario` (`InventoryPage.jsx`). **Confirmado (usuario):** la pantalla de inventario es la de lotes. |
| 2 | Reubicación del catálogo de tipos | **Decisión (mi llamada):** se intercambian las pantallas — `/productos` pasa a mostrar el catálogo de tipos — corrigiendo la inversión de nombres ya marcada en [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md). |
| 3 | Columnas Costo y Proveedor | **Decisión (mi llamada):** se quitan de esta tabla porque el mockup no las incluye; los datos siguen en la API. Si las querés visibles, se reincorporan. |
| 4 | Unidad de medida | **Decisión (mi llamada):** se agrega `unidad_medida` al modelo `Producto` con migración; su carga por formulario se resuelve en [`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md). |
| 5 | Diseño de referencia | **Confirmado (usuario):** el diseño vive en [`docs/pantallas.pen`](../../pantallas.pen) (archivo actualizado con el diseño vivo); los nodos citados (`pfMqI` y `z7C9Md`) existen en ese archivo. |
| 6 | Columna Alerta | **Decisión (mi llamada):** la columna se crea en este requerimiento pero su contenido (palabra y color) se define en [`REQ-INV-02`](./REQ-INV-02-alerta-de-vencimiento.md). |
| 7 | Fecha de apertura | **Decisión (mi llamada):** la "fecha de apertura" que pide el usuario es la `fecha_elaboracion` del modelo, que el mockup muestra como columna "Elaboración". |
