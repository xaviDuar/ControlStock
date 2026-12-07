# REQ-INV-02 — Alerta de vencimiento por lote

**Mockup:** Frame "Inventario" (`pfMqI`) de [`docs/pantallas.pen`](../../pantallas.pen) — columna "Alerta".
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md), [`calculovencimiento.md`](../../specs/por-aprobar/calculovencimiento.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/ProductosPage.jsx`, `src/frontend/src/index.css`.

---

## 1. Objetivo

Que cada fila del listado de lotes indique con una palabra y un color el estado del vencimiento del lote —**Vencido**, **Por vencer** o **Buen estado**— para que el usuario detecte de un vistazo qué hay que usar primero, qué está por vencerse y qué ya no sirve.

## 2. Estado actual

- La tabla de lotes (hoy en `/productos`) no tiene columna de alerta.
- [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md) define la regla: **Vencido** (vencimiento anterior a hoy), **Por vencer** (el tiempo restante es menor o igual al 10% de la duración total de la condición), **Buen estado** (el resto).
- No existe ningún cálculo de alerta en el frontend ni en el backend.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Columna "Alerta" | Palabra con color según el estado del vencimiento del lote | **Nuevo** |
| Estado "Vencido" | Palabra en rojo para lotes con vencimiento anterior a hoy | **Nuevo** |
| Estado "Por vencer" | Palabra en amarillo para lotes por vencer | **Nuevo** |
| Estado "Buen estado" | Palabra en verde para lotes dentro de término | **Nuevo** |
| Lote sin fecha de vencimiento | Sin palabra ni color ("—") | **Nuevo** |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-2.1 | Cada fila del listado muestra en la columna Alerta una de tres palabras: **Vencido**, **Por vencer** o **Buen estado**. |
| RF-2.2 | **Vencido**: la `fecha_vencimiento` del lote es anterior a hoy. |
| RF-2.3 | **Por vencer**: el tiempo restante hasta el vencimiento es menor o igual al 10% de la duración total de la condición (y el lote no está vencido). |
| RF-2.4 | **Buen estado**: el resto de los lotes con fecha de vencimiento. |
| RF-2.5 | Un lote sin fecha de vencimiento (o sin condición) no muestra alerta: la celda queda como "—". |
| RF-2.6 | El estado se calcula en el cliente a partir de `fecha_vencimiento` y la duración de la condición, y se recalcula al recargar el listado. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-2.1 | "Vencido" se muestra en rojo, "Por vencer" en amarillo y "Buen estado" en verde, con contraste legible sobre el fondo de la fila. |
| RNF-2.2 | La palabra siempre acompaña al color: el color nunca es el único indicador del estado. |
| RNF-2.3 | El estilo de la alerta (texto o píldora) sigue el diseño de la columna en el frame "Inventario". |
| RNF-2.4 | La alerta se evalúa contra la fecha del día en la zona horaria local (`es-ar`). |

## 6. Casos de uso

### UC-2.1 — Detectar lotes vencidos y por vencer

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Identificar rápidamente el estado de vencimiento de cada lote |
| **Precondiciones** | Sesión iniciada; el listado de lotes tiene datos |
| **Disparador** | El usuario entra a `/inventario` y mira la columna Alerta |

**Flujo principal**

1. El usuario entra a `/inventario`.
2. El sistema evalúa el estado de cada lote (vencido, por vencer o en buen estado).
3. La columna Alerta muestra la palabra con su color en cada fila.
4. El usuario identifica los lotes críticos y decide qué usar o descartar.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 3a | El lote está vencido | La fila muestra "Vencido" en rojo. |
| 3b | El lote está por vencer (≤ 10% de la duración) | La fila muestra "Por vencer" en amarillo. |
| 3c | El lote no tiene fecha de vencimiento | La celda muestra "—" sin color. |
| 3d | La condición es de fecha de proveedor | No hay fecha calculable: la celda muestra "—". |

**Postcondiciones:** el usuario sabe qué lotes están vencidos, por vencer o en buen estado. La pantalla no modifica datos.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-2.1 | **Given** un lote con `fecha_vencimiento` anterior a hoy, **when** se renderiza su fila, **then** muestra "Vencido" en rojo. |
| CA-2.2 | **Given** un lote cuyo tiempo restante es menor o igual al 10% de su duración total, **when** se renderiza su fila, **then** muestra "Por vencer" en amarillo. |
| CA-2.3 | **Given** un lote con más del 10% de tiempo restante, **when** se renderiza su fila, **then** muestra "Buen estado" en verde. |
| CA-2.4 | **Given** un lote sin fecha de vencimiento, **when** se renderiza su fila, **then** la columna Alerta muestra "—" sin color. |
| CA-2.5 | **Given** un listado con lotes en distintos estados, **when** se carga la tabla, **then** cada fila muestra su alerta correspondiente. |
| CA-2.6 | **Given** un lote con condición "Fin del día", **when** se renderiza el día de su elaboración, **then** muestra "Por vencer"; desde el día siguiente, "Vencido". |

## 8. Fuera de alcance

- Cambiar la regla del 10% o hacerla configurable.
- Notificaciones fuera de la pantalla (avisos, mails, recordatorios).
- Acciones sobre el lote vencido (descarte, desperdicio, merma) — eso pertenece a la gestión de desperdicios.
- Editar o extender manualmente la fecha de vencimiento.
- Alertas de stock o de cantidad.

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Regla de "Por vencer" | Se mantiene el umbral del 10% de la duración total. **Confirmado:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md). |
| 2 | Condición "Fin del día" | **Decisión (mi llamada):** se trata como duración de un día para la alerta: "Por vencer" el mismo día y "Vencido" al día siguiente. |
| 3 | Condición "Fecha de proveedor" | **Decisión (mi llamada):** sin fecha calculable, la alerta queda vacía ("—") como el lote sin vencimiento. |
| 4 | Lugar del cálculo | **Decisión (mi llamada):** se calcula en el frontend; no agrega campos ni endpoints nuevos. |
| 5 | Separación del requerimiento | **Decisión (mi llamada):** la columna se crea en [`REQ-INV-01`](./REQ-INV-01-listado-de-lotes.md) y su contenido se define acá. |
