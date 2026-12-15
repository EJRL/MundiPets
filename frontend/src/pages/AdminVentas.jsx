
import { useState } from 'react';

import {
  ShoppingCart,
  Search,
  Plus,
  X,
  Eye,
  Trash2,
  CalendarDays,
  DollarSign,
  TrendingUp,
  Receipt,
  Package,
  RefreshCw
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

function AdminVentas() {
  const {
    productos,
    ventas,
    clientes,
    cargandoVentas,
    cargarVentas,
    cargarProductos,
    crearVenta
  } = useInventario();

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [ventaSeleccionada, setVentaSeleccionada] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const [formulario, setFormulario] = useState({
    cliente_id: '',
    estado: 'Completada'
  });

  const [productoElegido, setProductoElegido] = useState('');
  const [cantidadElegida, setCantidadElegida] = useState(1);
  const [carritoVenta, setCarritoVenta] = useState([]);

  // TOTAL DE LA VENTA
  const totalFormulario = carritoVenta.reduce(
    (total, item) => total + item.precio * item.cantidad,
    0
  );

  // RESUMEN
  const totalVendido = ventas
    .filter((venta) => venta.estado === 'Completada')
    .reduce((total, venta) => total + Number(venta.total || 0), 0);

  const ventasCompletadas = ventas.filter(
    (venta) => venta.estado === 'Completada'
  ).length;

  const promedio = ventasCompletadas > 0
    ? totalVendido / ventasCompletadas
    : 0;

  // FILTRAR VENTAS
  const ventasFiltradas = ventas.filter((venta) => {
    const numero = String(venta.numero || '').toLowerCase();
    const cliente = String(venta.cliente || '').toLowerCase();
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      numero.includes(texto) || cliente.includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' || venta.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  // FORMULARIO
  const cambiarFormulario = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  };

  // ABRIR MODAL
  const abrirModalVenta = () => {
    setFormulario({
      cliente_id: '',
      estado: 'Completada'
    });

    setProductoElegido('');
    setCantidadElegida(1);
    setCarritoVenta([]);
    setModalAbierto(true);
  };

  // CANTIDAD EN CARRITO
  const cantidadEnCarrito = (productoId) => {
    const item = carritoVenta.find(
      (producto) => producto.productoId === Number(productoId)
    );

    return item ? item.cantidad : 0;
  };

  // AGREGAR PRODUCTO
  const agregarProducto = () => {
    if (!productoElegido) {
      alert('Selecciona un producto.');
      return;
    }

    const producto = productos.find(
      (item) => item.id === Number(productoElegido)
    );

    if (!producto) {
      alert('El producto seleccionado no está disponible.');
      return;
    }

    const cantidad = Number(cantidadElegida);

    if (!Number.isInteger(cantidad) || cantidad <= 0) {
      alert('Ingresa una cantidad válida.');
      return;
    }

    const cantidadActual = cantidadEnCarrito(producto.id);
    const cantidadTotal = cantidadActual + cantidad;

    if (cantidadTotal > producto.stock) {
      alert(
        `Stock insuficiente. Solo hay ${producto.stock} unidades disponibles de ${producto.nombre}.`
      );
      return;
    }

    setCarritoVenta((anterior) => {
      const existe = anterior.find(
        (item) => item.productoId === producto.id
      );

      if (existe) {
        return anterior.map((item) =>
          item.productoId === producto.id
            ? {
                ...item,
                cantidad: item.cantidad + cantidad
              }
            : item
        );
      }

      return [
        ...anterior,
        {
          productoId: producto.id,
          nombre: producto.nombre,
          precio: Number(producto.precio),
          cantidad
        }
      ];
    });

    setProductoElegido('');
    setCantidadElegida(1);
  };

  // QUITAR PRODUCTO
  const quitarProducto = (productoId) => {
    setCarritoVenta((anterior) =>
      anterior.filter(
        (item) => item.productoId !== productoId
      )
    );
  };

  // REGISTRAR VENTA EN MYSQL
  const registrarVenta = async (e) => {
    e.preventDefault();

    if (!formulario.cliente_id) {
      alert('Selecciona un cliente registrado.');
      return;
    }

    if (carritoVenta.length === 0) {
      alert('Agrega al menos un producto a la venta.');
      return;
    }

    // COMPROBAR STOCK ANTES DE ENVIAR
    for (const item of carritoVenta) {
      const productoActual = productos.find(
        (producto) => producto.id === item.productoId
      );

      if (!productoActual || productoActual.stock < item.cantidad) {
        alert(
          `Stock insuficiente de ${item.nombre}. Actualiza el inventario antes de continuar.`
        );

        return;
      }
    }

    try {
      setGuardando(true);

      await crearVenta({
        cliente_id: Number(formulario.cliente_id),
        origen: 'Presencial',
        estado: formulario.estado,
        productos: carritoVenta.map((item) => ({
          producto_id: item.productoId,
          cantidad: item.cantidad
        }))
      });

      // ACTUALIZAR STOCK DESDE MYSQL
      await cargarProductos();

      setFormulario({
        cliente_id: '',
        estado: 'Completada'
      });

      setCarritoVenta([]);
      setProductoElegido('');
      setCantidadElegida(1);
      setModalAbierto(false);

      alert('Venta registrada correctamente en la base de datos.');

    } catch (error) {
      console.error('Error al registrar venta:', error);

      alert(
        error.message ||
        'No se pudo registrar la venta. Verifica los datos e inténtalo nuevamente.'
      );

      // RECARGAR DATOS POR SI HUBO CAMBIOS EN EL SERVIDOR
      try {
        await cargarProductos();
        await cargarVentas();
      } catch (errorRecarga) {
        console.error('Error al actualizar los datos:', errorRecarga);
      }

    } finally {
      setGuardando(false);
    }
  };

  // FORMATO DE FECHA
  const formatearFecha = (fecha) => {
    if (!fecha) return 'Sin fecha';

    const fechaTexto = String(fecha);

    if (/^\d{4}-\d{2}-\d{2}$/.test(fechaTexto)) {
      const [anio, mes, dia] = fechaTexto.split('-');
      return `${dia}/${mes}/${anio}`;
    }

    const fechaObjeto = new Date(fecha);

    if (Number.isNaN(fechaObjeto.getTime())) {
      return fechaTexto;
    }

    return fechaObjeto.toLocaleDateString('es-BO');
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Gestión de ventas
          </h1>

          <p className="text-gray-500 mt-1">
            Administra y consulta las ventas de MundiPets.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={async () => {
              try {
                await cargarVentas();
                await cargarProductos();
              } catch (error) {
                alert('No se pudieron actualizar las ventas.');
              }
            }}
            disabled={cargandoVentas}
            className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 px-4 py-3 rounded-xl flex items-center justify-center gap-2"
          >
            <RefreshCw
              size={19}
              className={cargandoVentas ? 'animate-spin' : ''}
            />
            Actualizar
          </button>

          <button
            onClick={abrirModalVenta}
            className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition"
          >
            <Plus size={20} />
            Registrar venta
          </button>
        </div>
      </div>

      {/* TARJETAS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Total vendido</p>

              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                Bs. {totalVendido.toFixed(2)}
              </h2>
            </div>

            <div className="bg-green-100 p-3 rounded-xl">
              <DollarSign className="text-green-600" size={25} />
            </div>
          </div>

          <p className="text-sm text-green-600 mt-4">
            Ventas completadas
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Ventas completadas</p>

              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                {ventasCompletadas}
              </h2>
            </div>

            <div className="bg-blue-100 p-3 rounded-xl">
              <ShoppingCart className="text-blue-600" size={25} />
            </div>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Transacciones realizadas
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Promedio por venta</p>

              <h2 className="text-2xl font-bold text-gray-800 mt-2">
                Bs. {promedio.toFixed(2)}
              </h2>
            </div>

            <div className="bg-purple-100 p-3 rounded-xl">
              <TrendingUp className="text-purple-600" size={25} />
            </div>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Promedio de ventas completadas
          </p>
        </div>

      </div>

      {/* HISTORIAL */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Historial de ventas
          </h2>

          <div className="flex flex-col md:flex-row gap-3">

            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={19}
              />

              <input
                type="text"
                placeholder="Buscar por cliente o número de venta..."
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Completada">Completadas</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Cancelada">Canceladas</option>
            </select>

          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">N.º Venta</th>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Fecha</th>
                <th className="px-6 py-4">Productos</th>
                <th className="px-6 py-4">Total</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {cargandoVentas ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    Cargando ventas desde la base de datos...
                  </td>
                </tr>
              ) : (
                ventasFiltradas.map((venta) => (
                  <tr key={venta.id} className="hover:bg-gray-50">

                    <td className="px-6 py-4 font-semibold text-blue-600">
                      {venta.numero}
                    </td>

                    <td className="px-6 py-4 text-gray-700">
                      {venta.cliente}
                    </td>

                    <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                      {formatearFecha(venta.fecha)}
                    </td>

                    <td className="px-6 py-4 text-gray-600 max-w-xs">
                      {venta.productosTexto || 'Sin productos'}
                    </td>

                    <td className="px-6 py-4 font-semibold text-gray-800 whitespace-nowrap">
                      Bs. {Number(venta.total || 0).toFixed(2)}
                    </td>

                    <td className="px-6 py-4">
                      <span
                        className={`px-3 py-1 rounded-full text-xs font-semibold ${
                          venta.estado === 'Completada'
                            ? 'bg-green-100 text-green-700'
                            : venta.estado === 'Cancelada'
                              ? 'bg-red-100 text-red-700'
                              : 'bg-yellow-100 text-yellow-700'
                        }`}
                      >
                        {venta.estado}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">

                        <button
                          onClick={() => setVentaSeleccionada(venta)}
                          title="Ver detalles"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={19} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

              {!cargandoVentas && ventasFiltradas.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    No se encontraron ventas.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          Mostrando {ventasFiltradas.length} de {ventas.length} ventas.
        </div>

      </div>

      {/* MODAL NUEVA VENTA */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-2xl p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Registrar nueva venta
              </h2>

              <button
                type="button"
                onClick={() => setModalAbierto(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={registrarVenta} className="space-y-5">

              {/* CLIENTE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Seleccionar cliente
                </label>

                <select
                  name="cliente_id"
                  value={formulario.cliente_id}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                >
                  <option value="">Selecciona un cliente registrado</option>

                  {clientes.map((cliente) => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre} {cliente.documento ? `- ${cliente.documento}` : ''}
                    </option>
                  ))}
                </select>

                {clientes.length === 0 && (
                  <p className="text-sm text-red-500 mt-2">
                    No hay clientes registrados. Registra primero un cliente.
                  </p>
                )}
              </div>

              {/* PRODUCTOS */}
              <div className="border rounded-xl p-4 space-y-4">

                <div className="flex items-center gap-2">
                  <Package className="text-blue-600" size={21} />

                  <h3 className="font-semibold text-gray-800">
                    Agregar productos
                  </h3>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Producto del inventario
                  </label>

                  <select
                    value={productoElegido}
                    onChange={(e) => setProductoElegido(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">Selecciona un producto</option>

                    {productos.map((producto) => (
                      <option
                        key={producto.id}
                        value={producto.id}
                        disabled={producto.stock <= 0}
                      >
                        {producto.nombre} — Bs. {Number(producto.precio).toFixed(2)} — Stock: {producto.stock}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-col sm:flex-row gap-3">

                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Cantidad
                    </label>

                    <input
                      type="number"
                      min="1"
                      step="1"
                      value={cantidadElegida}
                      onChange={(e) => setCantidadElegida(e.target.value)}
                      className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="sm:self-end">
                    <button
                      type="button"
                      onClick={agregarProducto}
                      className="w-full bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2"
                    >
                      <Plus size={19} />
                      Agregar
                    </button>
                  </div>

                </div>

                {/* CARRITO */}
                <div>
                  <h4 className="font-medium text-gray-700 mb-3">
                    Productos de esta venta
                  </h4>

                  {carritoVenta.length === 0 ? (
                    <p className="text-sm text-gray-400 bg-gray-50 rounded-lg p-4 text-center">
                      Todavía no agregaste productos.
                    </p>
                  ) : (
                    <div className="space-y-2">

                      {carritoVenta.map((item) => (
                        <div
                          key={item.productoId}
                          className="flex items-center justify-between gap-3 bg-gray-50 p-3 rounded-lg"
                        >
                          <div className="min-w-0">
                            <p className="font-medium text-gray-800">
                              {item.nombre}
                            </p>

                            <p className="text-sm text-gray-500">
                              {item.cantidad} × Bs. {item.precio.toFixed(2)}
                            </p>
                          </div>

                          <div className="flex items-center gap-3">
                            <p className="font-semibold text-gray-800 whitespace-nowrap">
                              Bs. {(item.precio * item.cantidad).toFixed(2)}
                            </p>

                            <button
                              type="button"
                              onClick={() => quitarProducto(item.productoId)}
                              className="p-2 text-red-600 hover:bg-red-100 rounded-lg"
                              title="Quitar producto"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </div>
                      ))}

                    </div>
                  )}
                </div>

                {/* TOTAL */}
                <div className="border-t pt-4 flex justify-between items-center">
                  <span className="font-semibold text-gray-700">
                    Total de la venta
                  </span>

                  <span className="text-2xl font-bold text-green-600">
                    Bs. {totalFormulario.toFixed(2)}
                  </span>
                </div>

              </div>

              {/* ESTADO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado de la venta
                </label>

                <select
                  name="estado"
                  value={formulario.estado}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Completada">Completada</option>
                  <option value="Pendiente">Pendiente</option>
                </select>

                <p className="text-xs text-gray-500 mt-2">
                  {formulario.estado === 'Completada'
                    ? 'El backend descontará las unidades vendidas del inventario.'
                    : 'La venta quedará pendiente y no descontará unidades del inventario.'}
                </p>
              </div>

              {/* BOTONES */}
              <div className="flex gap-3 pt-2">

                <button
                  type="button"
                  onClick={() => setModalAbierto(false)}
                  disabled={guardando}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando || clientes.length === 0}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {guardando ? 'Guardando...' : 'Guardar venta'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES */}
      {ventaSeleccionada && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Detalle de venta
              </h2>

              <button
                onClick={() => setVentaSeleccionada(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <div className="space-y-4">

              <div className="flex items-center gap-3">
                <Receipt className="text-blue-600" size={22} />

                <div>
                  <p className="text-sm text-gray-500">Número de venta</p>
                  <p className="font-semibold">
                    {ventaSeleccionada.numero}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShoppingCart className="text-blue-600" size={22} />

                <div>
                  <p className="text-sm text-gray-500">Cliente</p>
                  <p className="font-semibold">
                    {ventaSeleccionada.cliente}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="text-blue-600" size={22} />

                <div>
                  <p className="text-sm text-gray-500">Fecha</p>
                  <p className="font-semibold">
                    {formatearFecha(ventaSeleccionada.fecha)}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Productos</p>

                {ventaSeleccionada.items?.length > 0 ? (
                  <div className="space-y-2">
                    {ventaSeleccionada.items.map((item, index) => (
                      <div
                        key={`${item.productoId}-${index}`}
                        className="flex justify-between gap-3 text-sm"
                      >
                        <span>
                          {item.nombre} × {item.cantidad}
                        </span>

                        <span className="font-medium whitespace-nowrap">
                          Bs. {Number(item.subtotal || item.precio * item.cantidad).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-medium">
                    {ventaSeleccionada.productosTexto || 'Sin productos'}
                  </p>
                )}
              </div>

              <div className="border-t pt-4 flex justify-between items-center">
                <span className="text-gray-600">Total</span>

                <span className="text-2xl font-bold text-green-600">
                  Bs. {Number(ventaSeleccionada.total || 0).toFixed(2)}
                </span>
              </div>

              <div>
                <span className="text-sm text-gray-500">Estado: </span>

                <span className="font-semibold">
                  {ventaSeleccionada.estado}
                </span>
              </div>

              <div>
                <span className="text-sm text-gray-500">Origen: </span>

                <span className="font-semibold">
                  {ventaSeleccionada.origen || 'Presencial'}
                </span>
              </div>

            </div>

            <button
              onClick={() => setVentaSeleccionada(null)}
              className="w-full mt-6 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700"
            >
              Cerrar
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminVentas;
