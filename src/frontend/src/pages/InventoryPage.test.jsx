import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent, within } from '@testing-library/react';
import InventoryPage from './InventoryPage';
import { fetchProductos, fetchTipos } from '../api/client';

vi.mock('../api/client', () => ({ fetchProductos: vi.fn(), fetchTipos: vi.fn() }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  fetchTipos.mockResolvedValue([]);
});

const LOTES = [
  {
    id_producto: 1,
    nombre: 'Leche entera',
    condicion: { metodo: 'refrigerado', anotacion: null, duracion_valor: 72, duracion_unidad: 'HS', especial: null },
    fecha_elaboracion: '2026-10-03',
    fecha_vencimiento: '2026-10-05',
    cantidad: 2,
    unidad_medida: null,
  },
  {
    id_producto: 2,
    nombre: 'Jamón cocido',
    condicion: { metodo: 'refrigerado', anotacion: null, duracion_valor: 5, duracion_unidad: 'DIAS', especial: null },
    fecha_elaboracion: '2026-10-02',
    fecha_vencimiento: null,
    cantidad: 4,
    unidad_medida: 'unidad',
  },
];

describe('REQ-INV-01 listado de lotes en /inventario', () => {
  test('CA-1.1 la tabla muestra las 8 columnas y una fila por lote', async () => {
    fetchProductos.mockResolvedValue(LOTES);
    render(<InventoryPage />);

    expect(await screen.findByText('Leche entera')).toBeTruthy();
    for (const header of ['Producto', 'Condición', 'Duración', 'Elaboración', 'Vencimiento', 'Cantidad', 'Medición', 'Alerta']) {
      expect(screen.getByText(header)).toBeTruthy();
    }
    expect(screen.getByText('Jamón cocido')).toBeTruthy();
    expect(screen.queryByText('Obs.')).toBeNull();
    expect(fetchTipos).not.toHaveBeenCalled();
  });

  test('CA-1.2 al final del listado se ve "2 lote(s) de producto"', async () => {
    fetchProductos.mockResolvedValue(LOTES);
    render(<InventoryPage />);

    expect(await screen.findByText('2 lote(s) de producto')).toBeTruthy();
  });

  test('CA-1.4 mientras la API responde se ve "Cargando..."', async () => {
    fetchProductos.mockReturnValue(new Promise(() => {}));
    render(<InventoryPage />);

    expect(await screen.findByText('Cargando...')).toBeTruthy();
  });

  test('CA-1.5 si la API falla se ve la caja de error y no la tabla', async () => {
    fetchProductos.mockRejectedValue(new Error('Error de red'));
    render(<InventoryPage />);

    expect(await screen.findByText('Error de red')).toBeTruthy();
    expect(screen.queryByText('Alerta')).toBeNull();
  });

  test('CA-1.3 sin lotes se ve la tarjeta del mockup, sin tabla', async () => {
    fetchProductos.mockResolvedValue([]);
    render(<InventoryPage />);

    expect(await screen.findByText('No hay productos cargados.')).toBeTruthy();
    expect(screen.getByText('Los lotes que registres van a aparecer acá.')).toBeTruthy();
    expect(screen.queryByText('Alerta')).toBeNull();
  });

  test('CA-1.6 los campos sin valor se muestran como "—"', async () => {
    fetchProductos.mockResolvedValue(LOTES);
    render(<InventoryPage />);

    const filaA = (await screen.findByText('Leche entera')).closest('.lotes-row');
    const filaB = screen.getByText('Jamón cocido').closest('.lotes-row');
    expect(within(filaA).getAllByText('—')).toHaveLength(1);
    expect(within(filaB).getAllByText('—')).toHaveLength(1);
    expect([...filaA.children].map(c => c.textContent)).toEqual([
      'Leche entera', 'Refrigerado', '72 HS', '03/10/2026', '05/10/2026', '2', '—', '',
    ]);
    expect([...filaB.children].map(c => c.textContent)).toEqual([
      'Jamón cocido', 'Refrigerado', '5 días', '02/10/2026', '—', '4', 'unidad', '',
    ]);
  });

  test('CA-1.7 la columna Medición muestra la unidad cargada', async () => {
    fetchProductos.mockResolvedValue(LOTES);
    render(<InventoryPage />);

    const filaB = (await screen.findByText('Jamón cocido')).closest('.lotes-row');
    expect(within(filaB).getByText('unidad')).toBeTruthy();
    expect(filaB.children[6].textContent).toBe('unidad');
  });

  test('CA-1.1 los formatos de fila siguen el mockup', async () => {
    fetchProductos.mockResolvedValue(LOTES);
    render(<InventoryPage />);

    expect(await screen.findByText('Leche entera')).toBeTruthy();
    for (const texto of ['Refrigerado', '72 HS', '5 días', '03/10/2026', '05/10/2026']) {
      expect(screen.getAllByText(texto).length).toBeGreaterThan(0);
    }
    expect(screen.getByText('2')).toBeTruthy();
    expect(screen.getByText('4')).toBeTruthy();
  });

  test('CA-1.1 las condiciones especiales se muestran en Duración', async () => {
    fetchProductos.mockResolvedValue([
      { id_producto: 3, nombre: 'Crema chantilly', condicion: { metodo: 'toppinera', anotacion: null, duracion_valor: null, duracion_unidad: null, especial: 'FIN_DEL_DIA' }, fecha_elaboracion: '2026-10-06', fecha_vencimiento: '2026-10-06', cantidad: 3, unidad_medida: 'kg' },
      { id_producto: 4, nombre: 'Facturas', condicion: { metodo: 'bodega', anotacion: null, duracion_valor: null, duracion_unidad: null, especial: 'PROVEEDOR' }, fecha_elaboracion: '2026-10-06', fecha_vencimiento: null, cantidad: 10, unidad_medida: 'unidad' },
      { id_producto: 5, nombre: 'Pan casero', condicion: { metodo: 'bodega', anotacion: null, duracion_valor: 1, duracion_unidad: 'DIAS', especial: null }, fecha_elaboracion: '2026-10-06', fecha_vencimiento: '2026-10-07', cantidad: 5, unidad_medida: 'unidad' },
      { id_producto: 6, nombre: 'Sin condición', condicion: null, fecha_elaboracion: '2026-10-06', fecha_vencimiento: '2026-10-08', cantidad: 1, unidad_medida: 'unidad' },
    ]);
    render(<InventoryPage />);

    expect(await screen.findByText('Crema chantilly')).toBeTruthy();
    expect(screen.getByText('Fin del día')).toBeTruthy();
    expect(screen.getByText('Fec. de proveedor')).toBeTruthy();
    expect(screen.getByText('1 día')).toBeTruthy();
    const fila = screen.getByText('Sin condición').closest('.lotes-row');
    expect(within(fila).getAllByText('—')).toHaveLength(2);
  });

  test('CA-1.2 el contador sigue a la búsqueda', async () => {
    fetchProductos.mockResolvedValueOnce(LOTES).mockResolvedValueOnce([LOTES[0]]);
    render(<InventoryPage />);

    expect(await screen.findByText('2 lote(s) de producto')).toBeTruthy();

    fireEvent.change(
      screen.getByPlaceholderText('Buscar por nombre o proveedor...'),
      { target: { value: 'leche' } },
    );

    expect(await screen.findByText('1 lote(s) de producto')).toBeTruthy();
    expect(fetchProductos).toHaveBeenCalledWith('leche');
  });
});
