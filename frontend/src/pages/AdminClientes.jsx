
import { useState } from 'react';

import {
  Users,
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Mail,
  Phone,
  MapPin,
  UserPlus,
  CreditCard
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

function AdminClientes() {
  const {
    clientes,
    crearCliente,
    actualizarCliente,
    eliminarCliente: eliminarClienteContexto,
    clientesCargando,
    clientesError
  } = useInventario();

  const [busqueda, setBusqueda] = useState('');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [modalDetalle, setModalDetalle] = useState(null);
  const [clienteEditando, setClienteEditando] = useState(null);
  const [guardando, setGuardando] = useState(false);

  const formularioInicial = {
    nombre: '',
    documento: '',
    correo: '',
    telefono: '',
    direccion: ''
  };

  const [formulario, setFormulario] = useState(formularioInicial);

  // BUSCAR POR NOMBRE O ID
  const clientesFiltrados = clientes.filter(cliente =>
    (cliente.nombre || '').toLowerCase().includes(busqueda.toLowerCase()) ||
    String(cliente.id).includes(busqueda)
  );

  // ABRIR FORMULARIO PARA NUEVO CLIENTE
  const abrirNuevoCliente = () => {
    setClienteEditando(null);
    setFormulario(formularioInicial);
    setModalAbierto(true);
  };

  // ABRIR FORMULARIO PARA EDITAR
  const abrirEditarCliente = (cliente) => {
    setClienteEditando(cliente);

    setFormulario({
      nombre: cliente.nombre || '',
      documento: cliente.documento || '',
      correo: cliente.correo || '',
      telefono: cliente.telefono || '',
      direccion: cliente.direccion || ''
    });

    setModalAbierto(true);
  };

  // CAMBIAR DATOS DEL FORMULARIO
  const cambiarFormulario = (e) => {
    const { name, value } = e.target;

    setFormulario(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // GUARDAR CLIENTE EN MYSQL
  const guardarCliente = async (e) => {
    e.preventDefault();

    if (guardando) return;

    const datosCliente = {
      nombre: formulario.nombre.trim(),
      documento: formulario.documento.trim(),
      correo: formulario.correo.trim().toLowerCase(),
      telefono: formulario.telefono.trim(),
      direccion: formulario.direccion.trim()
    };

    // EVITAR DOCUMENTOS REPETIDOS
    const documentoRepetido = clientes.some(cliente =>
      cliente.id !== clienteEditando?.id &&
      datosCliente.documento !== '' &&
      (cliente.documento || '').trim().toLowerCase() ===
      datosCliente.documento.toLowerCase()
    );

    if (documentoRepetido) {
      alert('Ya existe un cliente registrado con ese documento.');
      return;
    }

    // EVITAR TELÉFONOS REPETIDOS
    const telefonoRepetido = clientes.some(cliente =>
      cliente.id !== clienteEditando?.id &&
      datosCliente.telefono !== '' &&
      (cliente.telefono || '').trim() === datosCliente.telefono
    );

    if (telefonoRepetido) {
      alert('Ya existe un cliente registrado con ese teléfono.');
      return;
    }

    try {
      setGuardando(true);

      if (clienteEditando) {
        await actualizarCliente(clienteEditando.id, datosCliente);
        alert('Cliente actualizado correctamente.');
      } else {
        await crearCliente(datosCliente);
        alert('Cliente registrado correctamente.');
      }

      setFormulario(formularioInicial);
      setClienteEditando(null);
      setModalAbierto(false);

    } catch (error) {
      console.error('Error al guardar cliente:', error);
      alert(error.message || 'No se pudo guardar el cliente.');
    } finally {
      setGuardando(false);
    }
  };

  // ELIMINAR CLIENTE DE MYSQL
  const eliminarCliente = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de eliminar este cliente?'
    );

    if (!confirmar) return;

    try {
      await eliminarClienteContexto(id);

      if (modalDetalle?.id === id) {
        setModalDetalle(null);
      }

      alert('Cliente eliminado correctamente.');

    } catch (error) {
      console.error('Error al eliminar cliente:', error);
      alert(error.message || 'No se pudo eliminar el cliente.');
    }
  };

  // CERRAR FORMULARIO
  const cerrarModal = () => {
    setModalAbierto(false);
    setClienteEditando(null);
    setFormulario(formularioInicial);
  };

  // CLIENTES REGISTRADOS HOY
  const fechaHoy = new Date().toISOString().split('T')[0];

  const clientesHoy = clientes.filter(cliente =>
    String(cliente.fecha || '').slice(0, 10) === fechaHoy
  ).length;

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Gestión de clientes
          </h1>

          <p className="text-gray-500 mt-1">
            Administra la información de los clientes de MundiPets.
          </p>
        </div>

        <button
          onClick={abrirNuevoCliente}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Plus size={20} />
          Nuevo cliente
        </button>
      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Total de clientes</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {clientes.length}
              </h2>
            </div>

            <div className="bg-blue-100 p-3 rounded-xl">
              <Users className="text-blue-600" size={26} />
            </div>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Clientes registrados en el sistema
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Nuevos registros</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {clientesHoy}
              </h2>
            </div>

            <div className="bg-green-100 p-3 rounded-xl">
              <UserPlus className="text-green-600" size={26} />
            </div>
          </div>

          <p className="text-sm text-gray-500 mt-4">
            Clientes registrados hoy
          </p>
        </div>

      </div>

      {/* TABLA DE CLIENTES */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Lista de clientes
          </h2>

          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={19}
            />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre o ID del cliente..."
              className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>
        </div>

        {clientesError && (
          <div className="p-4 bg-red-50 text-red-600">
            Error al cargar clientes: {clientesError}
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Documento</th>
                <th className="px-6 py-4">Correo electrónico</th>
                <th className="px-6 py-4">Teléfono</th>
                <th className="px-6 py-4">Dirección</th>
                <th className="px-6 py-4">Registro</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {clientesCargando ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    Cargando clientes...
                  </td>
                </tr>
              ) : clientesFiltrados.map(cliente => (
                <tr key={cliente.id} className="hover:bg-gray-50">

                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                        {(cliente.nombre || '?').charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <span className="font-semibold text-gray-800">
                          {cliente.nombre}
                        </span>

                        <p className="text-xs text-gray-400">
                          ID: {cliente.id}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {cliente.documento || 'No registrado'}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {cliente.correo}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {cliente.telefono}
                  </td>

                  <td className="px-6 py-4 text-gray-600">
                    {cliente.direccion}
                  </td>

                  <td className="px-6 py-4 text-gray-500 whitespace-nowrap">
                    {cliente.fecha}
                  </td>

                  <td className="px-6 py-4">
                    <div className="flex justify-center gap-2">

                      <button
                        onClick={() => setModalDetalle(cliente)}
                        title="Ver detalles"
                        className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                      >
                        <Eye size={19} />
                      </button>

                      <button
                        onClick={() => abrirEditarCliente(cliente)}
                        title="Editar cliente"
                        className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                      >
                        <Pencil size={19} />
                      </button>

                      <button
                        onClick={() => eliminarCliente(cliente.id)}
                        title="Eliminar cliente"
                        className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                      >
                        <Trash2 size={19} />
                      </button>

                    </div>
                  </td>

                </tr>
              ))}

              {!clientesCargando && clientesFiltrados.length === 0 && (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    No se encontraron clientes.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          Mostrando {clientesFiltrados.length} de {clientes.length} clientes.
        </div>

      </div>

      {/* MODAL NUEVO / EDITAR CLIENTE */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {clienteEditando ? 'Editar cliente' : 'Registrar cliente'}
              </h2>

              <button
                onClick={cerrarModal}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={guardarCliente} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre completo
                </label>

                <input
                  type="text"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={cambiarFormulario}
                  placeholder="Ej. Carlos Mendoza"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Documento de identidad
                </label>

                <div className="relative">
                  <CreditCard
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                    size={19}
                  />

                  <input
                    type="text"
                    name="documento"
                    value={formulario.documento}
                    onChange={cambiarFormulario}
                    placeholder="Ej. 12345678"
                    className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Correo electrónico
                </label>

                <input
                  type="email"
                  name="correo"
                  value={formulario.correo}
                  onChange={cambiarFormulario}
                  placeholder="ejemplo@gmail.com"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Teléfono
                </label>

                <input
                  type="tel"
                  name="telefono"
                  value={formulario.telefono}
                  onChange={cambiarFormulario}
                  placeholder="Ej. 70123456"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Dirección
                </label>

                <input
                  type="text"
                  name="direccion"
                  value={formulario.direccion}
                  onChange={cambiarFormulario}
                  placeholder="Ej. La Paz"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              <div className="flex gap-3 pt-4">

                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {guardando
                    ? 'Guardando...'
                    : clienteEditando
                      ? 'Guardar cambios'
                      : 'Registrar cliente'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES */}
      {modalDetalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-md p-6">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Información del cliente
              </h2>

              <button
                onClick={() => setModalDetalle(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-3xl font-bold">
                {(modalDetalle.nombre || '?').charAt(0).toUpperCase()}
              </div>

              <h3 className="text-xl font-bold text-gray-800 mt-3">
                {modalDetalle.nombre}
              </h3>

              <p className="text-sm text-gray-500">
                Cliente de MundiPets
              </p>

              <p className="text-xs text-gray-400 mt-1">
                ID: {modalDetalle.id}
              </p>
            </div>

            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <CreditCard className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">
                    Documento de identidad
                  </p>
                  <p className="font-medium text-gray-800">
                    {modalDetalle.documento || 'No registrado'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Mail className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">
                    Correo electrónico
                  </p>
                  <p className="font-medium text-gray-800">
                    {modalDetalle.correo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">
                    Teléfono
                  </p>
                  <p className="font-medium text-gray-800">
                    {modalDetalle.telefono}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">
                    Dirección
                  </p>
                  <p className="font-medium text-gray-800">
                    {modalDetalle.direccion}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">
                  Fecha de registro
                </p>
                <p className="font-medium text-gray-800">
                  {modalDetalle.fecha}
                </p>
              </div>

            </div>

            <button
              onClick={() => setModalDetalle(null)}
              className="w-full mt-7 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700"
            >
              Cerrar
            </button>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminClientes;
