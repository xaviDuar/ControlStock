# REQ-INV-05 — Vencimiento calculado en el alta

**Mockup:** Frame del formulario de alta de lote en [`docs/pantallas.pen`](../../pantallas.pen) — campo "Vencimiento" (frame y nodo a confirmar junto con [`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md)).
**Specs vigentes:** [`calculovencimiento.md`](../../specs/por-aprobar/calculovencimiento.md), [`previewfecha.md`](../../specs/por-aprobar/previewfecha.md).
**Archivos implicados:** `src/backend/Inventory/models.py`, `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/RotulosPage.jsx`, `src/frontend/src/api/client.js`.

---

## 1. Objetivo

Que al dar de alta un lote la fecha de vencimiento se calcule automáticamente a partir de la fecha de apertura y la condición de conservación, y que el usuario la vea al instante antes de guardar, sin tipearla.

## 2. Estado actual

- El backend ya calcula el vencimiento: `calcular_fecha_vencimiento()` en `models.py` y `Producto.save()` rellena `fecha_vencimiento` al guardar (horas, días, meses, años, fin del día, fecha de proveedor).
- El frontend ya tiene la función espejo `calcularVencimiento()` en `RotulosPage.jsx`, usada para el preview de la pantalla de rótulos.
- La pantalla de inventario no tiene alta, por lo que hoy no hay preview en ese contexto.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Campo "Vencimiento" del alta | Fecha calculada automáticamente, solo lectura | **Nuevo** (en el formulario de inventario) |
| Preview en vivo | "vence dd/mm/aaaa" al elegir condición y fecha de apertura | **Nuevo** (reutiliza el patrón de [`previewfecha.md`](../../specs/por-aprobar/previewfecha.md)) |
| Condición "Fecha de proveedor" | Sin fecha calculable: el campo queda sin fecha | Se mantiene (misma regla de hoy) |
| Guardado | El backend recalcula y persiste `fecha_vencimiento` | Se mantiene |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-5.1 | La fecha de vencimiento se calcula automáticamente a partir de la fecha de apertura y la condición elegida; el usuario no la tipea. |
| RF-5.2 | El resultado se muestra al instante (preview) mientras se completa el formulario. |
| RF-5.3 | Reglas de cálculo: `HS` suma horas; `DIAS` suma días; `MESES` suma meses con ajuste de fin de mes; `ANIOS` suma años; `FIN_DEL_DIA` vence el mismo día; `PROVEEDOR` no se calcula. |
| RF-5.4 | Sin fecha de apertura o sin condición no hay vencimiento calculado. |
| RF-5.5 | Al guardar, el backend recalcula el vencimiento (`Producto.save()`) y lo persiste con el lote. |
| RF-5.6 | Si el usuario cambia la condición o la fecha de apertura, el preview se recalcula al instante. |
| RF-5.7 | El cálculo del preview usa la misma regla que el backend para que lo mostrado coincida con lo guardado. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-5.1 | El preview se muestra en formato `dd/mm/aaaa` (locale `es-ar`). |
| RNF-5.2 | El campo de vencimiento se muestra en modo solo lectura, junto a la fecha calculada. |
| RNF-5.3 | La fecha se interpreta a mediodía en el cálculo del cliente para evitar desfases de zona horaria (comportamiento existente). |
| RNF-5.4 | Con condición "Fecha de proveedor" el campo muestra que no hay fecha calculable, sin color de alerta. |

## 6. Casos de uso

### UC-5.1 — Cargar un lote y ver su vencimiento calculado

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Registrar un lote sabiendo cuándo vence, sin calcularlo a mano |
| **Precondiciones** | Sesión iniciada; formulario de alta abierto ([`REQ-INV-04`](./REQ-INV-04-alta-de-lote.md)) |
| **Disparador** | El usuario elige la condición y carga la fecha de apertura |

**Flujo principal**

1. El usuario elige el producto y la condición de conservación.
2. Carga la fecha de apertura.
3. El sistema calcula el vencimiento y lo muestra al instante.
4. El usuario completa el resto de los datos y guarda.
5. El backend recalcula y persiste el vencimiento con el lote.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 2a | Sin fecha de apertura | No hay preview. |
| 1a | Sin condición | No hay preview. |
| 1b | La condición es "Fin del día" | El vencimiento es la misma fecha de apertura. |
| 1c | La condición es "Fecha de proveedor" | No se calcula: el campo queda sin fecha. |
| 3a | El usuario cambia fecha o condición | El preview se recalcula al instante. |

**Postcondiciones:** el lote queda guardado con la fecha de vencimiento calculada, igual a la vista en el preview.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-5.1 | **Given** una fecha de apertura y una condición con duración en horas, **when** se calcula el vencimiento, **then** resulta la fecha de apertura más esas horas. |
| CA-5.2 | **Given** una condición con duración en días, **when** se calcula el vencimiento, **then** resulta la fecha de apertura más esos días. |
| CA-5.3 | **Given** una condición con duración en meses, **when** se calcula el vencimiento, **then** se suman los meses con ajuste de fin de mes (ej. 31/01 + 1 mes → 28/02). |
| CA-5.4 | **Given** una condición "Fin del día", **when** se calcula el vencimiento, **then** vence el mismo día de la apertura. |
| CA-5.5 | **Given** una condición "Fecha de proveedor", **when** se calcula el vencimiento, **then** no se calcula fecha y el campo queda sin valor. |
| CA-5.6 | **Given** fecha de apertura y condición cargadas, **when** se muestra el formulario, **then** el preview de vencimiento coincide con lo que guarda el backend. |
| CA-5.7 | **Given** fecha y condición cargadas, **when** el usuario cambia cualquiera de las dos, **then** el preview se recalcula al instante. |

## 8. Fuera de alcance

- Editar la fecha de vencimiento a mano.
- Reglas de días hábiles, feriados o vencimientos por tipo de producto más allá de la condición.
- Alertas o notificaciones del vencimiento (eso es [`REQ-INV-02`](./REQ-INV-02-alerta-de-vencimiento.md)).
- Cómo se define la fecha cuando el proveedor la fija (queda fuera, igual que hoy).

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Fuente de verdad del cálculo | **Decisión (mi llamada):** el cálculo del backend (`calcular_fecha_vencimiento`) es la fuente; el preview del cliente es su espejo, igual que en rótulos. |
| 2 | Fecha de apertura | **Decisión (mi llamada):** es la `fecha_elaboracion` del modelo, que el mockup muestra como "Elaboración" (ya marcado en [`REQ-INV-01`](./REQ-INV-01-listado-de-lotes.md)). |
| 3 | Condición "Fecha de proveedor" | **Decisión (mi llamada):** no se calcula ni se pide fecha manual; el lote queda sin vencimiento. |
| 4 | Reutilización del código | **Decisión (mi llamada):** se reutiliza la lógica de `calcularVencimiento` existente; si conviene, se extrae a un módulo compartido sin cambiar el comportamiento. |
