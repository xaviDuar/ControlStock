# REQ-INV-03 — Búsqueda y limpieza de filtros

**Mockup:** Frame "Inventario" (`pfMqI`) de [`docs/pantallas.pen`](../../pantallas.pen) — barra "Buscar producto o proveedor" con botón "Limpiar".
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md), [`busquedaproductos.md`](../../specs/por-aprobar/busquedaproductos.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/ProductosPage.jsx`, `src/frontend/src/api/client.js`, `src/backend/Inventory/api.py`, `src/frontend/src/index.css`.

---

## 1. Objetivo

Que el usuario pueda filtrar el listado de lotes escribiendo el nombre de un producto o un proveedor, y volver al listado completo con el botón **Limpiar**, sin salir de la pantalla de inventario.

## 2. Estado actual

- La barra de búsqueda ya existe en `/productos` (`ProductosPage.jsx`): input, botón **Limpiar** (aparece con texto) y tarjeta "No se encontraron productos..." con botón **Ver todos** cuando no hay coincidencias.
- `fetchProductos(query)` arma `GET /api/productos/?search=<query>`; el backend filtra con `SearchFilter` sobre `id_tipo_producto__nombre` y `proveedor`.
- El patrón de filtrado en tiempo real está documentado en [`busquedaproductos.md`](../../specs/por-aprobar/busquedaproductos.md) para el catálogo.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Barra de búsqueda | Input con ícono de lupa + botón "Limpiar" | Se mantiene (pasa a `/inventario`) |
| Placeholder del input | "Buscar producto o proveedor" | **Cambia** (hoy "Buscar por nombre o proveedor...") |
| Botón "Limpiar" | Vacía el buscador y muestra el listado completo | Se mantiene |
| Tarjeta "No se encontraron productos..." + "Ver todos" | Cuando la búsqueda no tiene coincidencias | Se mantiene |
| Contador de lotes | Refleja la cantidad de lotes filtrados | Se mantiene |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-3.1 | El usuario puede escribir en el buscador y el listado se filtra por nombre de producto o por proveedor. |
| RF-3.2 | El filtro se aplica mientras se escribe: cada cambio del input vuelve a consultar la API. |
| RF-3.3 | La consulta usa `GET /api/productos/?search=<texto>`; el backend filtra sobre nombre del tipo de producto y proveedor. |
| RF-3.4 | La búsqueda no distingue mayúsculas de minúsculas. |
| RF-3.5 | El botón **Limpiar** vacía el buscador y muestra de nuevo el listado completo; solo aparece cuando hay texto. |
| RF-3.6 | Sin coincidencias se muestra la tarjeta "No se encontraron productos para '&lt;texto&gt;'" con el botón **Ver todos**, que limpia el filtro y muestra todo. |
| RF-3.7 | El contador al pie muestra la cantidad de lotes que pasa el filtro. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-3.1 | La barra sigue el diseño del mockup: ancho fijo, ícono de lupa dentro del input y borde del sistema. |
| RNF-3.2 | El placeholder del input es "Buscar producto o proveedor". |
| RNF-3.3 | El botón **Limpiar** usa el estilo secundario y aparece a la derecha del input. |
| RNF-3.4 | La tarjeta de "sin resultados" mantiene el estilo de tarjeta centrada del resto de las pantallas. |

## 6. Casos de uso

### UC-3.1 — Buscar un lote por producto o proveedor

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Encontrar rápido los lotes de un producto o de un proveedor |
| **Precondiciones** | Sesión iniciada; hay lotes cargados |
| **Disparador** | El usuario escribe en el buscador de `/inventario` |

**Flujo principal**

1. El usuario entra a `/inventario` y ve el listado completo.
2. Escribe un texto en el buscador (ej. "pan" o el nombre de un proveedor).
3. El sistema consulta la API con el texto y filtra los lotes.
4. La tabla muestra solo las filas coincidentes, con el contador actualizado.
5. El usuario pulsa **Limpiar** y vuelve a ver el listado completo.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 3a | No hay coincidencias | Tarjeta "No se encontraron productos para '&lt;texto&gt;'" con botón **Ver todos**. |
| 3b | El texto está en mayúsculas o minúsculas | El resultado es el mismo (búsqueda insensible). |
| 3c | La API falla o no hay red | Caja de error con el mensaje; no se muestra la tabla. |
| 5a | El usuario pulsa **Ver todos** en vez de **Limpiar** | Se limpia el filtro y se muestra el listado completo. |

**Postcondiciones:** el usuario ve los lotes buscados o el listado completo. La pantalla no modifica datos.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-3.1 | **Given** un listado con lotes cargados, **when** el usuario escribe el nombre de un producto, **then** solo se muestran los lotes cuyo producto contiene ese texto. |
| CA-3.2 | **Given** un listado con lotes cargados, **when** el usuario escribe el nombre de un proveedor, **then** solo se muestran los lotes de ese proveedor. |
| CA-3.3 | **Given** un filtro activo, **when** el usuario pulsa **Limpiar**, **then** el buscador queda vacío y se muestra el listado completo. |
| CA-3.4 | **Given** una búsqueda sin coincidencias, **when** se responde la consulta, **then** se muestra la tarjeta "No se encontraron productos para '&lt;texto&gt;'". |
| CA-3.5 | **Given** la tarjeta de sin resultados, **when** el usuario pulsa **Ver todos**, **then** se limpia el filtro y se muestra el listado completo. |
| CA-3.6 | **Given** un texto escrito en mayúsculas o minúsculas, **when** se ejecuta la búsqueda, **then** el resultado es el mismo. |
| CA-3.7 | **Given** un filtro activo con resultados, **when** se actualiza el listado, **then** el contador muestra la cantidad de lotes filtrados. |

## 8. Fuera de alcance

- Búsqueda por otros campos (fechas, cantidad, condición, estado de alerta).
- Búsqueda avanzada, combinación de filtros o historial de búsquedas.
- Debounce / retardo entre teclas (se mantiene el comportamiento actual de consultar en cada tecla).
- Ordenamiento de los resultados.

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Dónde vive la búsqueda | En `/inventario`, junto al listado de lotes. **Confirmado (usuario):** el inventario tiene filtro de búsqueda con limpieza. |
| 2 | Placeholder | **Decisión (mi llamada):** se usa el texto del mockup, "Buscar producto o proveedor". |
| 3 | Debounce | **Decisión (mi llamada):** se mantiene el comportamiento actual (un request por tecla), ya documentado como limitación en [`busquedaproductos.md`](../../specs/por-aprobar/busquedaproductos.md). |
| 4 | Doble filtrado (backend + cliente) | **Decisión (mi llamada):** se conserva el patrón actual de la pantalla; si molesta en implementación, se simplifica sin cambiar el comportamiento visible. |
