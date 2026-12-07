# REQ-INV-06 — Lotes independientes y cantidad por lote

**Mockup:** Frame "Inventario" (`pfMqI`) de [`docs/pantallas.pen`](../../pantallas.pen) — filas de lote con columnas "Cantidad" y "Vencimiento".
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/ProductosPage.jsx`, `src/backend/Inventory/api.py`, `src/backend/Inventory/models.py`.

---

## 1. Objetivo

Que cada carga de producto sea un lote independiente, con su propia cantidad y su propia fecha de vencimiento: el mismo producto que entra en dos momentos o con dos vencimientos distintos son dos lotes separados, y la pantalla muestra la cantidad de cada uno por separado.

## 2. Estado actual

- El modelo `Producto` ya representa un lote (tipo de producto + condición + fechas + cantidad).
- El listado muestra una fila por registro de `Producto`.
- No hay ninguna regla explícita sobre la identidad de los lotes ni sobre cómo se cuenta la cantidad.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Fila por lote | Una fila por lote, con su cantidad y sus fechas | Se mantiene (se explicita la regla) |
| Mismo producto con vencimientos distintos | Dos filas independientes, sin fusionar | **Nuevo** (regla explícita) |
| Cantidad por lote | La cantidad cargada se muestra en la fila de ese lote | Se mantiene |
| Contador "N lote(s) de producto" | Cuenta lotes (filas), no productos distintos | Se mantiene |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-6.1 | Cada lote es un registro independiente y el listado muestra una fila por lote. |
| RF-6.2 | El mismo producto con otra fecha de vencimiento (u otra condición) genera lotes separados: nunca se fusionan en una sola fila. |
| RF-6.3 | La cantidad pertenece al lote, no al producto: cada fila muestra la cantidad de ese lote. |
| RF-6.4 | El contador "N lote(s) de producto" cuenta lotes (filas), no productos distintos. |
| RF-6.5 | Una búsqueda por nombre de producto puede devolver varias filas, una por cada lote de ese producto. |
| RF-6.6 | El alta de un lote nuevo ([`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md)) nunca modifica ni reemplaza a un lote existente. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-6.1 | No hay agrupación visual por producto: cada lote se ve como una fila propia, igual que en el mockup. |
| RNF-6.2 | Las filas mantienen el mismo estilo visual aunque repitan producto. |
| RNF-6.3 | El orden de las filas es el que devuelve la API, sin agrupar ni ordenar por ahora. |

## 6. Casos de uso

### UC-6.1 — Registrar dos lotes del mismo producto

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Mantener separados dos lotes del mismo producto con vencimientos distintos |
| **Precondiciones** | Sesión iniciada; ya existe un lote de "pan árabe" de 10 kg que vence el 10/08 |
| **Disparador** | Entra al local otro lote de "pan árabe" de 10 kg, que vence el 05/04 |

**Flujo principal**

1. El usuario da de alta el nuevo lote con su fecha de apertura y cantidad ([`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md)).
2. El sistema calcula su vencimiento (05/04) y lo guarda como registro nuevo.
3. El listado muestra dos filas de "pan árabe": una con 10 kg y vencimiento 10/08, otra con 10 kg y vencimiento 05/04.
4. El contador refleja dos lotes.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 2a | El lote nuevo coincide exactamente con uno existente (mismo producto y mismo vencimiento) | Se crea igual como lote aparte (no se suman cantidades; ver Decisión #3). |
| 3a | El usuario busca "pan árabe" | Se devuelven las dos filas. |

**Postcondiciones:** los dos lotes quedan registrados por separado, cada uno con su cantidad y su vencimiento.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-6.1 | **Given** un lote del producto X con vencimiento A, **when** se registra otro lote de X con vencimiento B, **then** el listado muestra dos filas independientes. |
| CA-6.2 | **Given** dos lotes del mismo producto, **when** se observa la tabla, **then** cada fila muestra su propia cantidad y su propio vencimiento. |
| CA-6.3 | **Given** dos lotes del mismo producto, **when** se mira el contador, **then** muestra 2 lotes. |
| CA-6.4 | **Given** dos lotes del mismo producto, **when** se busca por su nombre, **then** se devuelven ambas filas. |
| CA-6.5 | **Given** dos lotes del mismo producto con la misma cantidad, **when** se listan, **then** las cantidades no se suman: cada lote conserva la suya. |

## 8. Fuera de alcance

- Existencias totales por producto (suma de lotes).
- Fusión o división de lotes.
- Consumo, merma o descuento de cantidad por ventas.
- Alertas de stock mínimo o reposición.
- Lotes con cantidad parcial o desdoblada.

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Identidad del lote | **Confirmado (usuario):** lotes distintos son filas distintas (ej. 10 kg de pan árabe que vencen el 10/08 y 10 kg que vencen el 05/04). |
| 2 | Cantidad | **Confirmado (usuario):** la pantalla dice la cantidad que se está cargando; la cantidad es por lote. |
| 3 | Lotes idénticos | **Decisión (mi llamada):** dos cargas iguales (mismo producto y vencimiento) se registran como lotes aparte sin sumar cantidades; si más adelante hace falta acumularlas, se resuelve como un requerimiento nuevo. |
| 4 | Orden de filas | **Decisión (mi llamada):** se mantiene el orden de la API; no se ordena por vencimiento ni se agrupa por producto. |
| 5 | Sin existencias agregadas | **Decisión (mi llamada):** no se muestra el total por producto; cada lote se ve por separado. |
