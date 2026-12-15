
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

import {
  ShoppingBag,
  Search,
  Package,
  X,
  Plus,
  Minus,
  ShoppingCart,
  Trash2
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

const IMAGEN_PREDETERMINADA =
  'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?w=600';

export default function CatalogoProductos() {
  const { productos, ventas, crearVenta } = useInventario();
  const navigate = useNavigate();

  const [categoria, setCategoria] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');
  const [productoSeleccionado, setProductoSeleccionado] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [carrito, setCarrito] = useState([]);
  const [carritoAbierto, setCarritoAbierto] = useState(false);

  const [nombreCliente, setNombreCliente] = useState('');
  const [telefonoCliente, setTelefonoCliente] = useState('');
  const [datosPedidoAbiertos, setDatosPedidoAbiertos] = useState(false);

  // CATEGORÍAS DISPONIBLES
  const categorias = [
    'Todos',
    ...new Set(productos.map((producto) => producto.categoria))
  ];

  // FILTRAR PRODUCTOS
  const productosFiltrados = productos.filter((producto) => {
    const textoBusqueda = busqueda.toLowerCase();

    const coincideCategoria =
      categoria === 'Todos' || producto.categoria === categoria;

    const coincideBusqueda =
      producto.nombre.toLowerCase().includes(textoBusqueda) ||
      producto.categoria.toLowerCase().includes(textoBusqueda);

    return coincideCategoria && coincideBusqueda;
  });

  // TOTALES DEL CARRITO
  const totalUnidades = carrito.reduce(
    (total, producto) => total + producto.cantidad,
    0
  );

  const totalCompra = carrito.reduce(
    (total, producto) => total + producto.precio * producto.cantidad,
    0
  );

  // OBTENER UNIDADES RESERVADAS EN PEDIDOS PENDIENTES
  function obtenerUnidadesReservadas(id) {
    return ventas.reduce((total, venta) => {
      if (
        venta.estado !== 'Pendiente' ||
        venta.inventarioDescontado
      ) {
        return total;
      }

      const unidades = (venta.items || []).reduce((suma, item) => {
        const productoId =
          item.productoId ??
          item.producto_id ??
          item.id;

        return Number(productoId) === Number(id)
          ? suma + Number(item.cantidad || 0)
          : suma;
      }, 0);

      return total + unidades;
    }, 0);
  }

  // OBTENER STOCK DISPONIBLE PARA NUEVAS RESERVAS
  function obtenerStock(id) {
    const productoActual = productos.find(
      (producto) => Number(producto.id) === Number(id)
    );

    if (!productoActual) return 0;

    return Math.max(
      0,
      Number(productoActual.stock) - obtenerUnidadesReservadas(id)
    );
  }

  // ABRIR DETALLES
  function abrirProducto(producto) {
    setProductoSeleccionado(producto);
    setCantidad(1);
  }

  // AGREGAR PRODUCTO AL CARRITO
  function agregarAlCarrito() {
    if (!productoSeleccionado) return;

    const stockDisponible = obtenerStock(productoSeleccionado.id);

    const cantidadEnCarrito = carrito.find(
      (item) => item.id === productoSeleccionado.id
    )?.cantidad || 0;

    if (cantidad + cantidadEnCarrito > stockDisponible) {
      alert('No hay suficiente stock disponible.');
      return;
    }

    if (stockDisponible <= 0) {
      alert('Este producto no tiene stock disponible.');
      return;
    }

    setCarrito((carritoActual) => {
      const existe = carritoActual.some(
        (item) => item.id === productoSeleccionado.id
      );

      if (existe) {
        return carritoActual.map((item) =>
          item.id === productoSeleccionado.id
            ? { ...item, cantidad: item.cantidad + cantidad }
            : item
        );
      }

      return [
        ...carritoActual,
        {
          ...productoSeleccionado,
          cantidad
        }
      ];
    });

    setProductoSeleccionado(null);
    setCantidad(1);
  }

  // CAMBIAR CANTIDAD DESDE EL CARRITO
  function cambiarCantidad(id, cambio) {
    setCarrito((carritoActual) =>
      carritoActual
        .map((producto) => {
          if (producto.id !== id) return producto;

          const nuevaCantidad = producto.cantidad + cambio;

          if (nuevaCantidad > obtenerStock(id)) {
            alert('No hay más unidades disponibles.');
            return producto;
          }

          return {
            ...producto,
            cantidad: nuevaCantidad
          };
        })
        .filter((producto) => producto.cantidad > 0)
    );
  }

  // ELIMINAR PRODUCTO DEL CARRITO
  function eliminarProducto(id) {
    setCarrito((carritoActual) =>
      carritoActual.filter((producto) => producto.id !== id)
    );
  }

  // VACIAR TODO EL CARRITO
  function vaciarCarrito() {
    setCarrito([]);
  }

  // REGISTRAR PEDIDO WEB COMO PENDIENTE
  async function finalizarPedido() {
    const sesionGuardada = sessionStorage.getItem(
      'usuarioAutenticado'
    );

    if (!sesionGuardada) {
      alert('Debes iniciar sesión para realizar una reserva.');
      navigate('/login');
      return;
    }

    let clienteSesion;

    try {
      clienteSesion = JSON.parse(sesionGuardada);
    } catch {
      sessionStorage.removeItem('usuarioAutenticado');

      alert('Tu sesión no es válida. Inicia sesión nuevamente.');
      navigate('/login');
      return;
    }

    if (
      clienteSesion?.rol !== 'Cliente' ||
      !Number.isInteger(Number(clienteSesion?.cliente_id)) ||
      Number(clienteSesion.cliente_id) <= 0
    ) {
      alert(
        'No se pudo identificar tu cuenta de cliente. Inicia sesión nuevamente.'
      );
      return;
    }

    if (!nombreCliente.trim()) {
      alert('Ingresa tu nombre completo.');
      return;
    }

    if (carrito.length === 0) {
      alert('Tu carrito está vacío.');
      return;
    }

    // COMPROBAR STOCK ANTES DE REGISTRAR
    for (const item of carrito) {
      if (item.cantidad > obtenerStock(item.id)) {
        alert(
          `Ya no hay suficientes unidades disponibles de ${item.nombre}. Revisa tu carrito.`
        );
        return;
      }
    }

    try {
      const resultado = await crearVenta({
        cliente_id: Number(clienteSesion.cliente_id),
        trabajador_id: null,
        origen: 'Web',
        estado: 'Pendiente',
        productos: carrito.map((item) => ({
          producto_id: Number(item.id),
          cantidad: Number(item.cantidad)
        }))
      });

      const numeroPedido = resultado?.id
        ? `V-${resultado.id}`
        : 'Reserva registrada';

      setCarrito([]);
      setNombreCliente('');
      setTelefonoCliente('');
      setDatosPedidoAbiertos(false);
      setCarritoAbierto(false);

      alert(
        `¡Reserva registrada correctamente!\n\n` +
        `Número de pedido: ${numeroPedido}\n` +
        `Estado: Pendiente\n` +
        `Total: Bs ${resultado?.total ?? totalCompra}\n\n` +
        `Puedes recoger tus productos y realizar el pago en MundiPets.`
      );

    } catch (error) {
      console.error('Error al registrar reserva:', error);

      alert(
        error.message ||
        'No se pudo registrar la reserva. Intenta nuevamente.'
      );
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-12">
      <div className="max-w-7xl mx-auto">

        {/* ENCABEZADO */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-5 mb-10">

          <div className="text-center sm:text-left">
            <h1 className="text-4xl font-bold text-gray-800 mb-3">
              Tienda MundiPets
            </h1>

            <p className="text-gray-600">
              Todo lo que tu mascota necesita.
            </p>
          </div>

          {/* BOTÓN DEL CARRITO */}
          <button
            onClick={() => setCarritoAbierto(true)}
            className="flex items-center gap-3 bg-white px-5 py-3 rounded-xl shadow-sm hover:shadow-md transition"
          >
            <ShoppingCart className="text-blue-600" />

            <span className="font-semibold text-gray-700">
              Carrito: {totalUnidades}
            </span>
          </button>

        </div>

        {/* BUSCADOR */}
        <div className="max-w-xl mx-auto mb-8">
          <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">
            <Search className="text-gray-400 mr-3" />

            <input
              type="text"
              placeholder="Buscar productos..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full outline-none text-gray-700"
            />
          </div>
        </div>

        {/* CATEGORÍAS */}
        <div className="flex justify-center flex-wrap gap-3 mb-10">
          {categorias.map((opcion) => (
            <button
              key={opcion}
              onClick={() => setCategoria(opcion)}
              className={`px-5 py-2 rounded-lg font-semibold transition ${
                categoria === opcion
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-blue-50'
              }`}
            >
              {opcion}
            </button>
          ))}
        </div>

        {/* TARJETAS DE PRODUCTOS */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-7">

          {productosFiltrados.map((producto) => (
            <button
              key={producto.id}
              onClick={() => abrirProducto(producto)}
              className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition text-left"
            >
              <div className="h-52 overflow-hidden">
                <img
                  src={producto.imagen || IMAGEN_PREDETERMINADA}
                  alt={producto.nombre}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = IMAGEN_PREDETERMINADA;
                  }}
                  className="w-full h-full object-cover hover:scale-105 transition duration-300"
                />
              </div>

              <div className="p-5">
                <span className="text-xs font-semibold text-blue-600 bg-blue-50 px-3 py-1 rounded-full">
                  {producto.categoria}
                </span>

                <h2 className="text-lg font-bold text-gray-800 mt-4">
                  {producto.nombre}
                </h2>

                <p className="text-gray-500 text-sm mt-2">
                  {producto.descripcion}
                </p>

                <div className="flex items-center justify-between mt-5">
                  <span className="text-2xl font-bold text-blue-600">
                    Bs {producto.precio}
                  </span>

                  <Package className="text-gray-400" size={22} />
                </div>

                <p className={`text-sm font-semibold mt-3 ${
                  obtenerStock(producto.id) > 0
                    ? 'text-green-600'
                    : 'text-red-500'
                }`}>
                  {obtenerStock(producto.id) > 0
                    ? `Stock disponible: ${obtenerStock(producto.id)}`
                    : 'Agotado'}
                </p>

                <p className="text-blue-600 text-sm font-semibold mt-2">
                  Ver detalles →
                </p>
              </div>
            </button>
          ))}

        </div>

        {/* SIN RESULTADOS */}
        {productosFiltrados.length === 0 && (
          <div className="bg-white rounded-xl shadow-sm p-10 text-center mt-6">
            <ShoppingBag
              size={45}
              className="mx-auto text-gray-400 mb-4"
            />

            <h2 className="text-xl font-bold text-gray-700">
              No encontramos productos
            </h2>

            <p className="text-gray-500 mt-2">
              Intenta buscar otro producto.
            </p>
          </div>
        )}

      </div>

      {/* MODAL DE DETALLES DEL PRODUCTO */}
      {productoSeleccionado && (
        <div
          className="fixed inset-0 z-[100] bg-black/60 flex items-center justify-center p-4"
          onClick={() => setProductoSeleccionado(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-y-auto relative"
            onClick={(e) => e.stopPropagation()}
          >

            <button
              onClick={() => setProductoSeleccionado(null)}
              className="absolute top-4 right-4 z-10 bg-white rounded-full p-2 shadow hover:bg-gray-100"
              aria-label="Cerrar ventana"
            >
              <X size={22} />
            </button>

            <div className="grid grid-cols-1 md:grid-cols-2">

              <div className="h-64 md:h-full min-h-64">
                <img
                  src={productoSeleccionado.imagen || IMAGEN_PREDETERMINADA}
                  alt={productoSeleccionado.nombre}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = IMAGEN_PREDETERMINADA;
                  }}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-7">

                <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-sm font-semibold">
                  {productoSeleccionado.categoria}
                </span>

                <h2 className="text-2xl font-bold text-gray-800 mt-5">
                  {productoSeleccionado.nombre}
                </h2>

                <p className="text-gray-600 mt-4 leading-relaxed">
                  {productoSeleccionado.descripcion}
                </p>

                <p className="text-3xl font-bold text-blue-600 mt-6">
                  Bs {productoSeleccionado.precio}
                </p>

                <p className={`font-semibold text-sm mt-3 ${
                  obtenerStock(productoSeleccionado.id) > 0
                    ? 'text-green-600'
                    : 'text-red-500'
                }`}>
                  {obtenerStock(productoSeleccionado.id) > 0
                    ? `Disponible: ${obtenerStock(productoSeleccionado.id)} unidades`
                    : 'Producto agotado'}
                </p>

                {/* SELECCIÓN DE CANTIDAD */}
                <div className="mt-7">
                  <p className="font-semibold text-gray-700 mb-3">
                    Cantidad
                  </p>

                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => setCantidad(Math.max(1, cantidad - 1))}
                      className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200"
                      aria-label="Disminuir cantidad"
                    >
                      <Minus size={20} />
                    </button>

                    <span className="text-xl font-bold text-gray-800">
                      {cantidad}
                    </span>

                    <button
                      onClick={() => {
                        const stock = obtenerStock(productoSeleccionado.id);

                        const cantidadEnCarrito = carrito.find(
                          (item) => item.id === productoSeleccionado.id
                        )?.cantidad || 0;

                        if (cantidad + cantidadEnCarrito < stock) {
                          setCantidad(cantidad + 1);
                        }
                      }}
                      disabled={
                        cantidad + (carrito.find(
                          (item) => item.id === productoSeleccionado.id
                        )?.cantidad || 0) >= obtenerStock(productoSeleccionado.id)
                      }
                      className="bg-gray-100 p-2 rounded-lg hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                      aria-label="Aumentar cantidad"
                    >
                      <Plus size={20} />
                    </button>
                  </div>
                </div>

                <p className="text-gray-600 mt-5">
                  Subtotal:
                  <strong className="text-gray-800 ml-2">
                    Bs {productoSeleccionado.precio * cantidad}
                  </strong>
                </p>

                <button
                  onClick={agregarAlCarrito}
                  disabled={obtenerStock(productoSeleccionado.id) <= 0}
                  className="w-full bg-blue-600 text-white py-3 rounded-xl font-semibold mt-6 hover:bg-blue-700 transition flex items-center justify-center gap-2 disabled:bg-gray-400 disabled:cursor-not-allowed"
                >
                  <ShoppingCart size={20} />
                  Agregar al carrito
                </button>

              </div>
            </div>
          </div>
        </div>
      )}

      {/* PANEL LATERAL DEL CARRITO */}
      {carritoAbierto && (
        <>
          {/* FONDO OSCURO */}
          <div
            className="fixed inset-0 bg-black/50 z-[110]"
            onClick={() => setCarritoAbierto(false)}
          />

          {/* PANEL */}
          <div className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[120] flex flex-col">

            {/* ENCABEZADO DEL CARRITO */}
            <div className="flex items-center justify-between p-6 border-b">
              <div>
                <h2 className="text-2xl font-bold text-gray-800">
                  Mi carrito
                </h2>

                <p className="text-sm text-gray-500">
                  {totalUnidades} unidades agregadas
                </p>
              </div>

              <button
                onClick={() => setCarritoAbierto(false)}
                className="p-2 rounded-full hover:bg-gray-100"
                aria-label="Cerrar carrito"
              >
                <X size={24} />
              </button>
            </div>

            {/* LISTA DE PRODUCTOS */}
            <div className="flex-1 overflow-y-auto p-6">

              {carrito.length === 0 ? (
                <div className="text-center py-16">
                  <ShoppingCart
                    size={55}
                    className="mx-auto text-gray-300 mb-4"
                  />

                  <h3 className="text-xl font-semibold text-gray-700">
                    Tu carrito está vacío
                  </h3>

                  <p className="text-gray-500 mt-2">
                    Agrega productos para comenzar tu compra.
                  </p>

                  <button
                    onClick={() => setCarritoAbierto(false)}
                    className="mt-6 bg-blue-600 text-white px-6 py-3 rounded-xl hover:bg-blue-700"
                  >
                    Explorar productos
                  </button>
                </div>
              ) : (
                <div className="space-y-6">

                  {carrito.map((producto) => (
                    <div
                      key={producto.id}
                      className="flex gap-4 border-b pb-5"
                    >

                      <img
                        src={producto.imagen || IMAGEN_PREDETERMINADA}
                        alt={producto.nombre}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = IMAGEN_PREDETERMINADA;
                        }}
                        className="w-24 h-24 object-cover rounded-xl"
                      />

                      <div className="flex-1">

                        <h3 className="font-bold text-gray-800">
                          {producto.nombre}
                        </h3>

                        <p className="text-blue-600 font-semibold mt-1">
                          Bs {producto.precio}
                        </p>

                        {/* CONTROLES DE CANTIDAD */}
                        <div className="flex items-center gap-3 mt-3">

                          <button
                            onClick={() => cambiarCantidad(producto.id, -1)}
                            className="p-1 bg-gray-100 rounded hover:bg-gray-200"
                            aria-label="Disminuir cantidad"
                          >
                            <Minus size={16} />
                          </button>

                          <span className="font-semibold">
                            {producto.cantidad}
                          </span>

                          <button
                            onClick={() => cambiarCantidad(producto.id, 1)}
                            disabled={producto.cantidad >= obtenerStock(producto.id)}
                            className="p-1 bg-gray-100 rounded hover:bg-gray-200 disabled:opacity-40 disabled:cursor-not-allowed"
                            aria-label="Aumentar cantidad"
                          >
                            <Plus size={16} />
                          </button>

                        </div>

                        <p className="text-gray-600 text-sm mt-2">
                          Subtotal: Bs {producto.precio * producto.cantidad}
                        </p>

                        {/* ELIMINAR PRODUCTO */}
                        <button
                          onClick={() => eliminarProducto(producto.id)}
                          className="flex items-center gap-1 text-red-500 text-sm mt-3 hover:text-red-700"
                        >
                          <Trash2 size={16} />
                          Eliminar producto
                        </button>

                      </div>
                    </div>
                  ))}

                </div>
              )}

            </div>

            {/* TOTAL Y ACCIONES */}
            {carrito.length > 0 && (
              <div className="border-t p-6 bg-gray-50">

                <button
                  onClick={vaciarCarrito}
                  className="text-red-500 text-sm hover:text-red-700 mb-4"
                >
                  Vaciar carrito completo
                </button>

                <div className="flex justify-between items-center mb-5">
                  <span className="text-lg font-semibold text-gray-700">
                    Total de compra
                  </span>

                  <span className="text-2xl font-bold text-blue-600">
                    Bs {totalCompra}
                  </span>
                </div>

                {/* BOTÓN PARA INICIAR LA RESERVA */}
                <button
                  onClick={() => {
                    const sesion = sessionStorage.getItem(
                      'usuarioAutenticado'
                    );

                    if (!sesion) {
                      alert('Inicia sesión para reservar tus productos.');
                      navigate('/login');
                      return;
                    }

                    setDatosPedidoAbiertos(true);
                  }}
                  className="w-full bg-blue-600 text-white py-4 rounded-xl font-bold hover:bg-blue-700 transition"
                >
                  Reservar productos
                </button>

                {/* FORMULARIO DE RESERVA */}
                {datosPedidoAbiertos && (
                  <div className="mt-5 p-4 bg-white border border-gray-200 rounded-xl">

                    <h3 className="text-lg font-bold text-gray-800 mb-2">
                      Datos para tu reserva
                    </h3>

                    <p className="text-sm text-gray-500 mb-4">
                      Completa tus datos para registrar el pedido.
                      El pago se realizará al recoger los productos.
                    </p>

                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Nombre completo *
                    </label>

                    <input
                      type="text"
                      value={nombreCliente}
                      onChange={(e) => setNombreCliente(e.target.value)}
                      placeholder="Ingresa tu nombre completo"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 mb-4 outline-none focus:border-blue-500"
                    />

                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      Teléfono (opcional)
                    </label>

                    <input
                      type="tel"
                      value={telefonoCliente}
                      onChange={(e) => setTelefonoCliente(e.target.value)}
                      placeholder="Ingresa tu teléfono"
                      className="w-full border border-gray-300 rounded-lg px-3 py-3 mb-4 outline-none focus:border-blue-500"
                    />

                    <button
                      onClick={finalizarPedido}
                      className="w-full bg-green-600 text-white py-3 rounded-xl font-bold hover:bg-green-700 transition"
                    >
                      Confirmar reserva
                    </button>

                    <button
                      onClick={() => setDatosPedidoAbiertos(false)}
                      className="w-full text-gray-500 py-2 mt-2 hover:text-gray-800"
                    >
                      Cancelar
                    </button>

                  </div>
                )}

                <button
                  onClick={() => setCarritoAbierto(false)}
                  className="w-full text-gray-600 py-3 mt-2 hover:text-gray-900"
                >
                  Seguir comprando
                </button>

              </div>
            )}

          </div>
        </>
      )}

    </div>
  );
}
