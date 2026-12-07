import { describe, test, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, cleanup, fireEvent } from '@testing-library/react';
import ProductosPage from './ProductosPage';
import { fetchTipos, fetchProductos } from '../api/client';

vi.mock('../api/client', () => ({ fetchTipos: vi.fn(), fetchProductos: vi.fn() }));

afterEach(cleanup);
beforeEach(() => {
  vi.clearAllMocks();
  fetchProductos.mockResolvedValue([]);
});

const TIPOS = [
  {
    id_tipo_producto: 1,
    nombre: 'Leche entera',
    vencimiento_refrigerado: '72 HS',
    vencimiento_congelado: null,
    vencimiento_bodega: null,
    vencimiento_toppinera: null,
    observaciones: null,
  },
  {
    id_tipo_producto: 2,
    nombre: 'Masa de pizza',
    vencimiento_refrigerado: null,
    vencimiento_congelado: '90 días',
    vencimiento_bodega: null,
    vencimiento_toppinera: null,
    observaciones: null,
  },
];

describe('REQ-INV-01 reubicación del catálogo de tipos', () => {
  test('CA-1.8 en /productos se ve el catálogo de tipos reubicado', async () => {
    fetchTipos.mockResolvedValue([TIPOS[0]]);
    render(<ProductosPage />);

    expect(await screen.findByText('Leche entera')).toBeTruthy();
    for (const header of ['Producto', 'Refrigerado', 'Congelado', 'Bodega', 'Toppinera', 'Obs.']) {
      expect(screen.getByText(header)).toBeTruthy();
    }
    expect(screen.getByText('72 HS')).toBeTruthy();
    expect(screen.getAllByText('—')).toHaveLength(4);
    expect(screen.getByText('1 tipo(s) de producto')).toBeTruthy();
  });

  test('CA-1.8 el buscador del catálogo sigue filtrando', async () => {
    fetchTipos.mockResolvedValue(TIPOS);
    render(<ProductosPage />);
    await screen.findByText('Masa de pizza');

    fireEvent.change(
      screen.getByPlaceholderText('Buscar por nombre de producto...'),
      { target: { value: 'leche' } },
    );

    expect(await screen.findByText('Leche entera')).toBeTruthy();
    expect(screen.queryByText('Masa de pizza')).toBeNull();
    expect(fetchTipos).toHaveBeenCalledWith('leche');

    fireEvent.click(screen.getByText('Limpiar'));

    expect(await screen.findByText('Masa de pizza')).toBeTruthy();
  });

  test('CA-1.8 /productos no muestra la tabla de lotes', async () => {
    fetchTipos.mockResolvedValue([TIPOS[0]]);
    render(<ProductosPage />);
    await screen.findByText('Leche entera');

    expect(screen.queryByText('Duración')).toBeNull();
    expect(screen.queryByText('Alerta')).toBeNull();
    expect(fetchProductos).not.toHaveBeenCalled();
  });
});
