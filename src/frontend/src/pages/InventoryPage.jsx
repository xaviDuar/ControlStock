import { useState, useEffect } from 'react';
import { fetchProductos } from '../api/client';

function formatearFecha(f) {
  if (!f) return '—';
  const [anio, mes, dia] = f.split('-');
  return `${dia}/${mes}/${anio}`;
}

function formatearMetodo(cond) {
  if (!cond || !cond.metodo) return '—';
  return cond.metodo.charAt(0).toUpperCase() + cond.metodo.slice(1);
}

function formatearDuracion(cond) {
  if (!cond) return '—';
  if (cond.especial === 'FIN_DEL_DIA') return 'Fin del día';
  if (cond.especial === 'PROVEEDOR') return 'Fec. de proveedor';
  const valor = cond.duracion_valor;
  const unidad = cond.duracion_unidad;
  if (valor == null || !unidad) return '—';
  const plural = valor === 1 ? '' : 's';
  if (unidad === 'HS') return `${valor} HS`;
  if (unidad === 'DIAS') return `${valor} día${plural}`;
  if (unidad === 'MESES') return `${valor} mes${plural}`;
  if (unidad === 'ANIOS') return `${valor} año${plural}`;
  return `${valor} ${unidad}`;
}

export default function InventoryPage() {
  const [productos, setProductos] = useState([]);
  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    setLoading(true);
    setError('');
    fetchProductos(query)
      .then(data => setProductos(data))
      .catch(err => setError(err.message))
      .finally(() => setLoading(false));
  }, [query]);

  return (
    <div>
      <h1>Inventario</h1>
      <div className="search-bar">
        <input type="text" placeholder="Buscar por nombre o proveedor..."
          value={query} onChange={e => setQuery(e.target.value)} />
        {query && <button className="btn btn-secondary" onClick={() => setQuery('')}>Limpiar</button>}
      </div>

      {loading && <p style={{ color: 'var(--text-secondary)' }}>Cargando...</p>}
      {error && <div className="message error">{error}</div>}

      {!loading && !error && productos.length > 0 && (
        <div className="product-list">
          <div className="lotes-row lotes-header">
            <span>Producto</span>
            <span>Condición</span>
            <span>Duración</span>
            <span>Elaboración</span>
            <span>Vencimiento</span>
            <span>Cantidad</span>
            <span>Medición</span>
            <span>Alerta</span>
          </div>
          {productos.map(p => (
            <div className="lotes-row" key={p.id_producto}>
              <span className="prod-name">{p.nombre}</span>
              <span className="lotes-cond">{formatearMetodo(p.condicion)}</span>
              <span>{formatearDuracion(p.condicion)}</span>
              <span>{formatearFecha(p.fecha_elaboracion)}</span>
              <span>{formatearFecha(p.fecha_vencimiento)}</span>
              <span>{p.cantidad ?? '—'}</span>
              <span>{p.unidad_medida || '—'}</span>
              <span className="lotes-alerta"></span>
            </div>
          ))}
        </div>
      )}

      {!loading && !error && productos.length === 0 && query && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ color: 'var(--text-secondary)' }}>No se encontraron productos para "{query}"</p>
          <button className="btn" style={{ marginTop: 16 }} onClick={() => setQuery('')}>Ver todos</button>
        </div>
      )}

      {!loading && !error && productos.length === 0 && !query && (
        <div className="card" style={{ textAlign: 'center', padding: 48 }}>
          <p style={{ fontSize: '15px', color: 'var(--text)' }}>No hay productos cargados.</p>
          <p style={{ fontSize: '12px', color: 'var(--text-secondary)', margin: '8px 0 0' }}>Los lotes que registres van a aparecer acá.</p>
        </div>
      )}

      {!loading && !error && productos.length > 0 && (
        <p style={{ color: 'var(--text-secondary)', fontSize: '0.72rem', marginTop: 10 }}>
          {productos.length} lote(s) de producto
        </p>
      )}
    </div>
  );
}
