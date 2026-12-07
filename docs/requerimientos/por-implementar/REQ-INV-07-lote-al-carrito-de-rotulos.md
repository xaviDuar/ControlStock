# REQ-INV-07 — Lote al carrito de rótulos

**Mockup:** Frame "Inventario" (`pfMqI`) de [`docs/pantallas.pen`](../../pantallas.pen) — botón "+" de cada fila de lote.
**Specs vigentes:** [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md), [`carritorotulos.md`](../../specs/por-aprobar/carritorotulos.md), [`generadorrotulos.md`](../../specs/por-aprobar/generadorrotulos.md).
**Archivos implicados:** `src/frontend/src/pages/InventoryPage.jsx`, `src/frontend/src/pages/RotulosPage.jsx`, `src/frontend/src/api/client.js`, `src/frontend/src/index.css`.

---

## 1. Objetivo

Que desde el listado de lotes se pueda agregar un lote al carrito de rótulos —indicando cuántos rótulos se quieren generar— sin salir de la pantalla de inventario, para preparar las etiquetas justo en el momento en que se revisa el inventario.

## 2. Estado actual

- El carrito de rótulos vive en `/rotulos` (`cartItems` en `RotulosPage.jsx`), con clave `producto+fecha`, y no tiene cantidad de rótulos por ítem.
- No hay forma de agregar al carrito desde el inventario.
- El mockup muestra un botón "+" en cada fila del listado de lotes.
- [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md) ya describe el flujo: tocar el icono de la fila, indicar la cantidad de rótulos y agregarlo al carrito.

## 3. Estado objetivo (qué cambia)

| Elemento (mockup) | Contenido | Estado |
|---|---|---|
| Botón "+" por fila | Agrega ese lote al carrito de rótulos | **Nuevo** |
| Formulario en la fila | Pide la cantidad de rótulos a generar | **Nuevo** |
| Confirmar con cantidad válida | El lote se agrega al carrito con esa cantidad | **Nuevo** |
| Confirmar sin cantidad | Se pide completar la cantidad; no se agrega nada | **Nuevo** |
| Ítem del carrito | Incorpora la cantidad de rótulos además de producto y fecha | **Cambia** |

## 4. Requerimientos funcionales

| ID | Requerimiento |
|---|---|
| RF-7.1 | Cada fila del listado tiene un botón "+" para agregar ese lote al carrito de rótulos. |
| RF-7.2 | Al pulsarlo se muestra un formulario en la fila pidiendo la cantidad de rótulos a generar. |
| RF-7.3 | Confirmar con una cantidad válida agrega el lote al carrito con esa cantidad de rótulos. |
| RF-7.4 | Confirmar sin cantidad muestra un aviso pidiendo completarla y no agrega nada. |
| RF-7.5 | Una cantidad inválida (cero, negativa o no numérica) se rechaza con un aviso de cantidad válida. |
| RF-7.6 | El carrito acumula los lotes agregados y es accesible desde `/rotulos` ([`carritorotulos.md`](../../specs/por-aprobar/carritorotulos.md)). |
| RF-7.7 | El mismo lote (mismo producto y fecha) no se agrega dos veces: se bloquea con un aviso, igual que en el generador de rótulos. |
| RF-7.8 | El carrito disponible en `/inventario` y `/rotulos` es el mismo: lo agregado desde el inventario aparece en la Lista para rótulos. |

## 5. Requerimientos visuales / no funcionales

| ID | Requerimiento |
|---|---|
| RNF-7.1 | El botón "+" usa el estilo del mockup (borde de acento, ícono más) y está al final de la fila. |
| RNF-7.2 | El formulario de cantidad aparece en la fila sin desalinear la tabla ni tapar el resto del listado. |
| RNF-7.3 | Al agregar, el usuario recibe una confirmación clara (mensaje o actualización del contador del carrito). |
| RNF-7.4 | El formulario se cierra solo tras confirmar o cancelar, dejando el listado como estaba. |

## 6. Casos de uso

### UC-7.1 — Agregar un lote al carrito de rótulos

| | |
|---|---|
| **Actor** | Usuario con sesión iniciada |
| **Objetivo** | Preparar los rótulos de un lote sin salir del inventario |
| **Precondiciones** | Sesión iniciada; el listado tiene lotes |
| **Disparador** | El usuario pulsa el "+" de la fila de un lote |

**Flujo principal**

1. El usuario pulsa el "+" de la fila de un lote.
2. La fila muestra el formulario pidiendo la cantidad de rótulos.
3. El usuario ingresa la cantidad.
4. Confirma.
5. El lote se agrega al carrito con esa cantidad.
6. El carrito queda disponible en `/rotulos`.

**Flujos alternativos y excepciones**

| # | Caso | Resultado |
|---|---|---|
| 3a | Confirma sin cantidad | Aviso "completá la cantidad"; no se agrega nada. |
| 3b | La cantidad es cero, negativa o no numérica | Aviso de cantidad válida; no se agrega nada. |
| 5a | El lote ya está en el carrito | Se bloquea con un aviso (mismo producto y fecha). |
| 4a | El usuario cancela | El formulario se cierra sin agregar nada. |

**Postcondiciones:** el carrito contiene el lote con la cantidad de rótulos indicada; el listado de inventario queda igual.

## 7. Criterios de aceptación

| ID | Criterio (Given / When / Then) |
|---|---|
| CA-7.1 | **Given** un lote en el listado, **when** el usuario pulsa el "+", **then** aparece el formulario de cantidad de rótulos en su fila. |
| CA-7.2 | **Given** el formulario abierto con una cantidad válida, **when** confirma, **then** el lote se agrega al carrito con esa cantidad. |
| CA-7.3 | **Given** el formulario abierto sin cantidad, **when** confirma, **then** se pide completar la cantidad y no se agrega nada. |
| CA-7.4 | **Given** una cantidad inválida, **when** confirma, **then** se pide una cantidad válida y no se agrega nada. |
| CA-7.5 | **Given** un lote ya agregado al carrito, **when** se intenta agregar de nuevo, **then** se bloquea con un aviso. |
| CA-7.6 | **Given** un lote agregado desde el inventario, **when** el usuario abre `/rotulos`, **then** el lote aparece en la Lista para rótulos con su cantidad de rótulos. |
| CA-7.7 | **Given** el formulario abierto, **when** el usuario cancela, **then** no se agrega nada y el listado queda como estaba. |

## 8. Fuera de alcance

- La generación efectiva de los rótulos (sigue en desarrollo, ver [`carritorotulos.md`](../../specs/por-aprobar/carritorotulos.md)).
- Editar la cantidad de rótulos desde el inventario (se gestiona desde el carrito).
- Quitar lotes del carrito desde el inventario (se quita con la "X" en `/rotulos`).
- Persistencia del carrito tras recargar la página (limitación conocida del carrito).
- Imprimir o exportar los rótulos.

## 9. Decisiones

| # | Punto | Decisión |
|---|---|---|
| 1 | Acción del "+" | **Confirmado (usuario):** el "+" de cada fila agrega el lote al carrito de rótulos. |
| 2 | Cantidad de rótulos | **Confirmado:** se indica al agregar, según [`consultainventario.md`](../../specs/por-aprobar/consultainventario.md). |
| 3 | Carrito compartido | **Decisión (mi llamada):** el carrito pasa a ser estado compartido entre `/inventario` y `/rotulos`, y el ítem incorpora la cantidad de rótulos. |
| 4 | Duplicados | **Decisión (mi llamada):** se mantiene el bloqueo por producto+fecha, igual que `addToCart` de hoy. |
