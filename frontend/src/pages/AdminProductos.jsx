
import { useState } from 'react';

import {
  Package,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  AlertTriangle,
  Boxes
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

function AdminProductos() {
  const {
    productos,
    crearProducto,
    actualizarProducto,
    eliminarProducto,
    productosCargando,
    productosError
  } = useInventario();

  const [busqueda, setBusqueda] = useState('');
  const [categoriaFiltro, setCategoriaFiltro] = useState('Todas');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [productoEditar, setProductoEditar] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const formularioInicial = {
    nombre: '',
    categoria: 'Alimentos',
    precio: '',
    stock: '',
    descripcion: '',
    imagen: ''
  };

  const [formulario, setFormulario] = useState(formularioInicial);

  const categorias = [
    'Todas',
    'Alimentos',
    'Juguetes',
    'Accesorios',
    'Higiene',
    'Medicamentos',
    'Otros'
  ];

  // FILTRAR PRODUCTOS
  const productosFiltrados = productos.filter((producto) => {
    const coincideNombre = producto.nombre
      .toLowerCase()
      .includes(busqueda.toLowerCase());

    const coincideCategoria =
      categoriaFiltro === 'Todas' ||
      producto.categoria === categoriaFiltro;

    return coincideNombre && coincideCategoria;
  });

  // CONTAR PRODUCTOS CON STOCK BAJO
  const stockBajo = productos.filter(
    (producto) =>
      producto.estado !== 'Inactivo' &&
      producto.stock <= 5
  ).length;

  // ABRIR MODAL DE REGISTRO
  const abrirNuevoProducto = () => {
    setProductoEditar(null);
    setFormulario({ ...formularioInicial });
    setModalAbierto(true);
  };

  // ABRIR MODAL DE EDICIÓN
  const abrirEditarProducto = (producto) => {
    setProductoEditar(producto);

    setFormulario({
      nombre: producto.nombre,
      categoria: producto.categoria,
      precio: producto.precio,
      stock: producto.stock,
      descripcion: producto.descripcion,
      imagen: producto.imagen
    });

    setModalAbierto(true);
  };

  // CERRAR MODAL
  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setFormulario({ ...formularioInicial });
    setProductoEditar(null);
  };

  // CONTROLAR FORMULARIO
  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value
    }));
  };

  // REGISTRAR O ACTUALIZAR
  const guardarProducto = async (e) => {
    e.preventDefault();

    const nuevoProducto = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      precio: Number(formulario.precio),
      stock: Number(formulario.stock)
    };

    if (!nuevoProducto.nombre) {
      alert('Ingresa el nombre del producto.');
      return;
    }

    if (
      formulario.precio === '' ||
      formulario.stock === '' ||
      !Number.isFinite(nuevoProducto.precio) ||
      !Number.isInteger(nuevoProducto.stock) ||
      nuevoProducto.precio < 0 ||
      nuevoProducto.stock < 0
    ) {
      alert('Verifica el precio y el stock ingresados.');
      return;
    }

    try {
      setGuardando(true);

      if (productoEditar) {
        await actualizarProducto(
          productoEditar.id,
          nuevoProducto
        );

        alert('Producto actualizado correctamente.');
      } else {
        await crearProducto(nuevoProducto);

        alert('Producto registrado correctamente.');
      }

      setModalAbierto(false);
      setFormulario({ ...formularioInicial });
      setProductoEditar(null);

    } catch (error) {
      console.error('Error al guardar producto:', error);
      alert(error.message || 'No se pudo guardar el producto.');
    } finally {
      setGuardando(false);
    }
  };

  // ELIMINAR PRODUCTO (ELIMINACIÓN LÓGICA)
  const manejarEliminarProducto = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de desactivar este producto? El producto se conservará en el inventario como Inactivo.'
    );

    if (!confirmar) return;

    try {
      await eliminarProducto(id);

      alert('Producto desactivado correctamente.');
    } catch (error) {
      console.error('Error al desactivar producto:', error);
      alert(error.message || 'No se pudo desactivar el producto.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100">

      {/* ENCABEZADO */}
      <header className="bg-white shadow-sm px-6 py-5">
        <div className="max-w-7xl mx-auto flex items-center gap-3">
          <Package size={30} className="text-blue-600" />

          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              Gestión de productos
            </h1>

            <p className="text-sm text-gray-500">
              Administración del inventario de MundiPets
            </p>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6">

        {/* ESTADÍSTICAS */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">
                  Total de productos
                </p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {productos.length}
                </h2>
              </div>

              <Package size={32} className="text-blue-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">
                  Unidades disponibles
                </p>

                <h2 className="text-3xl font-bold text-gray-800 mt-2">
                  {productos
                    .filter((producto) => producto.estado !== 'Inactivo')
                    .reduce(
                      (total, producto) => total + producto.stock,
                      0
                    )}
                </h2>
              </div>

              <Boxes size={32} className="text-green-600" />
            </div>
          </div>

          <div className="bg-white rounded-xl p-5 shadow-sm">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-gray-500 text-sm">
                  Productos con stock bajo
                </p>

                <h2 className="text-3xl font-bold text-red-600 mt-2">
                  {stockBajo}
                </h2>
              </div>

              <AlertTriangle size={32} className="text-red-500" />
            </div>
          </div>

        </div>

        {/* BUSCADOR Y BOTÓN */}
        <div className="bg-white rounded-xl p-5 shadow-sm mb-6">

          <div className="flex flex-col lg:flex-row gap-4 justify-between">

            <div className="flex flex-col sm:flex-row gap-3 flex-1">

              <div className="relative flex-1">
                <Search
                  size={20}
                  className="absolute left-3 top-3 text-gray-400"
                />

                <input
                  type="text"
                  placeholder="Buscar producto..."
                  value={busqueda}
                  onChange={(e) => setBusqueda(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <select
                value={categoriaFiltro}
                onChange={(e) => setCategoriaFiltro(e.target.value)}
                className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
              >
                {categorias.map((categoria) => (
                  <option key={categoria} value={categoria}>
                    {categoria}
                  </option>
                ))}
              </select>

            </div>

            <button
              onClick={abrirNuevoProducto}
              className="bg-blue-600 text-white px-5 py-3 rounded-lg flex items-center justify-center gap-2 hover:bg-blue-700"
            >
              <Plus size={20} />
              Nuevo producto
            </button>

          </div>

        </div>

        {/* TABLA DE PRODUCTOS */}
        <div className="bg-white rounded-xl shadow-sm overflow-hidden">

          <div className="p-5 border-b">
            <h2 className="text-lg font-bold text-gray-800">
              Inventario de productos
            </h2>
          </div>

          {productosError && (
            <div className="p-4 bg-red-50 text-red-700">
              Error al conectar con el servidor: {productosError}
            </div>
          )}

          <div className="overflow-x-auto">

            <table className="w-full text-left">

              <thead className="bg-gray-50 text-gray-500 text-sm">
                <tr>
                  <th className="p-4">Producto</th>
                  <th className="p-4">Categoría</th>
                  <th className="p-4">Precio</th>
                  <th className="p-4">Stock</th>
                  <th className="p-4">Estado</th>
                  <th className="p-4">Acciones</th>
                </tr>
              </thead>

              <tbody>

                {productosCargando ? (
                  <tr>
                    <td colSpan="6" className="p-8 text-center text-gray-500">
                      Cargando productos desde la base de datos...
                    </td>
                  </tr>
                ) : (
                  <>
                    {productosFiltrados.map((producto) => (

                      <tr
                        key={producto.id}
                        className="border-t hover:bg-gray-50"
                      >

                        <td className="p-4">
                          <div className="flex items-center gap-3">

                            {producto.imagen ? (
                              <img
                                src={producto.imagen}
                                alt={producto.nombre}
                                className="w-12 h-12 object-cover rounded-lg"
                              />
                            ) : (
                              <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                                <Package className="text-gray-400" />
                              </div>
                            )}

                            <div>
                              <p className="font-semibold text-gray-800">
                                {producto.nombre}
                              </p>

                              <p className="text-xs text-gray-400">
                                ID: {producto.id}
                              </p>
                            </div>

                          </div>
                        </td>

                        <td className="p-4 text-gray-600">
                          {producto.categoria}
                        </td>

                        <td className="p-4 font-semibold text-gray-800">
                          Bs {producto.precio.toFixed(2)}
                        </td>

                        <td className="p-4 text-gray-700">
                          {producto.stock}
                        </td>

                        {/* ESTADO REAL DEL PRODUCTO */}
                        <td className="p-4">
                          {producto.estado === 'Inactivo' ? (
                            <span className="bg-gray-200 text-gray-700 px-3 py-1 rounded-full text-xs font-semibold">
                              Inactivo
                            </span>
                          ) : producto.stock <= 5 ? (
                            <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-xs font-semibold">
                              Stock bajo
                            </span>
                          ) : (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold">
                              Disponible
                            </span>
                          )}
                        </td>

                        <td className="p-4">
                          <div className="flex gap-2">

                            <button
                              onClick={() => abrirEditarProducto(producto)}
                              className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200"
                              title="Editar"
                            >
                              <Pencil size={18} />
                            </button>

                            {producto.estado !== 'Inactivo' && (
                              <button
                                onClick={() => manejarEliminarProducto(producto.id)}
                                className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200"
                                title="Desactivar producto"
                              >
                                <Trash2 size={18} />
                              </button>
                            )}

                          </div>
                        </td>

                      </tr>

                    ))}

                    {productosFiltrados.length === 0 && (
                      <tr>
                        <td
                          colSpan="6"
                          className="p-8 text-center text-gray-500"
                        >
                          No se encontraron productos.
                        </td>
                      </tr>
                    )}
                  </>
                )}

              </tbody>

            </table>

          </div>

        </div>

      </main>

      {/* MODAL PARA REGISTRAR Y EDITAR */}
      {modalAbierto && (

        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">

          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center p-6 border-b">

              <h2 className="text-xl font-bold text-gray-800">
                {productoEditar ? 'Editar producto' : 'Registrar producto'}
              </h2>

              <button
                onClick={cerrarModal}
                disabled={guardando}
                className="text-gray-500 hover:text-red-500"
              >
                <X size={24} />
              </button>

            </div>

            <form onSubmit={guardarProducto} className="p-6 space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del producto
                </label>

                <input
                  type="text"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={manejarCambio}
                  placeholder="Ej. Alimento para perros"
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Categoría
                </label>

                <select
                  name="categoria"
                  value={formulario.categoria}
                  onChange={manejarCambio}
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {categorias.filter((c) => c !== 'Todas').map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {categoria}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Precio (Bs)
                  </label>

                  <input
                    type="number"
                    name="precio"
                    value={formulario.precio}
                    onChange={manejarCambio}
                    min="0"
                    step="0.01"
                    placeholder="0.00"
                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Stock
                  </label>

                  <input
                    type="number"
                    name="stock"
                    value={formulario.stock}
                    onChange={manejarCambio}
                    min="0"
                    step="1"
                    placeholder="0"
                    className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Descripción
                </label>

                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  placeholder="Describe el producto..."
                  rows="3"
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  URL de imagen
                </label>

                <input
                  type="text"
                  name="imagen"
                  value={formulario.imagen}
                  onChange={manejarCambio}
                  placeholder="https://..."
                  className="w-full border rounded-lg p-3 outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div className="flex gap-3 pt-3">

                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                  className="flex-1 border border-gray-300 py-3 rounded-lg hover:bg-gray-100 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-lg hover:bg-blue-700 disabled:opacity-50"
                >
                  {guardando
                    ? 'Guardando...'
                    : productoEditar
                      ? 'Guardar cambios'
                      : 'Registrar producto'}
                </button>

              </div>

            </form>

          </div>

        </div>

      )}

    </div>
  );
}

export default AdminProductos;
