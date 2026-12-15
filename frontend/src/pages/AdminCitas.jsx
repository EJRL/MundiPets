
import { useState, useEffect } from 'react';

import {
  CalendarDays,
  Search,
  Plus,
  Pencil,
  Trash2,
  Eye,
  X,
  Clock,
  PawPrint,
  User,
  UserPlus,
  Stethoscope,
  ClipboardList,
  BriefcaseMedical,
  AlertCircle
} from 'lucide-react';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

function AdminCitas() {
  const hoy = new Date().toISOString().split('T')[0];

  const formularioInicial = {
    cliente_id: '',
    mascota_id: '',
    trabajador_id: '',
    servicio_id: '',
    fecha: hoy,
    hora: '',
    motivo: '',
    estado: 'Pendiente'
  };

  const clienteInicial = {
    documento: '',
    nombre: '',
    correo: '',
    telefono: '',
    direccion: ''
  };

  const mascotaInicial = {
    nombre: '',
    especie: '',
    raza: '',
    edad: '',
    sexo: '',
    descripcion: '',
    imagen: '',
    estado: 'Disponible'
  };

  const [citas, setCitas] = useState([]);

  const [clientes, setClientes] = useState([]);
  const [mascotas, setMascotas] = useState([]);
  const [trabajadores, setTrabajadores] = useState([]);
  const [servicios, setServicios] = useState([]);

  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [citaEditando, setCitaEditando] = useState(null);
  const [citaDetalle, setCitaDetalle] = useState(null);

  const [formulario, setFormulario] = useState(formularioInicial);

  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);
  const [error, setError] = useState('');

  // REGISTRO DE CLIENTE Y MASCOTA
  const [mostrarNuevoCliente, setMostrarNuevoCliente] = useState(false);
  const [mostrarNuevaMascota, setMostrarNuevaMascota] = useState(false);

  const [nuevoCliente, setNuevoCliente] = useState(clienteInicial);
  const [nuevaMascota, setNuevaMascota] = useState(mascotaInicial);

  const [guardandoCliente, setGuardandoCliente] = useState(false);
  const [guardandoMascota, setGuardandoMascota] = useState(false);

  // PETICIONES AL BACKEND
  const peticion = async (ruta, opciones = {}) => {
    const respuesta = await fetch(`${API_URL}${ruta}`, {
      ...opciones,
      headers: {
        'Content-Type': 'application/json',
        ...opciones.headers
      }
    });

    const datos = await respuesta.json().catch(() => null);

    if (!respuesta.ok) {
      const mensaje = Array.isArray(datos?.message)
        ? datos.message.join(', ')
        : datos?.message || 'Ocurrió un error en la solicitud';

      throw new Error(mensaje);
    }

    return datos;
  };

  // CARGAR CITAS
  const cargarCitas = async () => {
    const datos = await peticion('/citas');
    setCitas(datos);
  };

  // CARGAR CLIENTES, MASCOTAS, TRABAJADORES Y SERVICIOS
  const cargarOpciones = async () => {
    const datos = await peticion('/citas/opciones');

    setClientes(datos.clientes || []);
    setMascotas(datos.mascotas || []);
    setTrabajadores(datos.trabajadores || []);
    setServicios(datos.servicios || []);
  };

  // CARGA INICIAL
  useEffect(() => {
    const iniciar = async () => {
      try {
        setCargando(true);
        setError('');

        await Promise.all([
          cargarCitas(),
          cargarOpciones()
        ]);
      } catch (err) {
        setError(err.message);
      } finally {
        setCargando(false);
      }
    };

    iniciar();
  }, []);

  // MASCOTAS DEL CLIENTE SELECCIONADO
  const mascotasDisponibles = mascotas.filter(mascota =>
    Number(mascota.cliente_id) === Number(formulario.cliente_id)
  );

  // FILTRAR CITAS
  const citasFiltradas = citas.filter(cita => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      (cita.cliente || '').toLowerCase().includes(texto) ||
      (cita.mascota || '').toLowerCase().includes(texto) ||
      (cita.veterinario || '').toLowerCase().includes(texto) ||
      (cita.servicio || '').toLowerCase().includes(texto) ||
      (cita.motivo || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' || cita.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  // CONTADORES
  const totalPendientes = citas.filter(
    cita => cita.estado === 'Pendiente'
  ).length;

  const totalConfirmadas = citas.filter(
    cita => cita.estado === 'Confirmada'
  ).length;

  const totalCompletadas = citas.filter(
    cita => cita.estado === 'Completada'
  ).length;

  // ABRIR FORMULARIO NUEVO
  const abrirNuevaCita = () => {
    setCitaEditando(null);
    setFormulario({
      ...formularioInicial,
      fecha: hoy
    });

    setNuevoCliente(clienteInicial);
    setNuevaMascota(mascotaInicial);

    setMostrarNuevoCliente(false);
    setMostrarNuevaMascota(false);

    setError('');
    setModalAbierto(true);
  };

  // ABRIR FORMULARIO DE EDICIÓN
  const abrirEditarCita = (cita) => {
    setCitaEditando(cita);

    setFormulario({
      cliente_id: String(cita.cliente_id || ''),
      mascota_id: String(cita.mascota_id || ''),
      trabajador_id: String(cita.trabajador_id || ''),
      servicio_id: String(cita.servicio_id || ''),
      fecha: cita.fecha || hoy,
      hora: (cita.hora || '').slice(0, 5),
      motivo: cita.motivo || '',
      estado: cita.estado || 'Pendiente'
    });

    setMostrarNuevoCliente(false);
    setMostrarNuevaMascota(false);
    setError('');
    setModalAbierto(true);
  };

  // CAMBIAR FORMULARIO DE CITA
  const cambiarFormulario = (e) => {
    const { name, value } = e.target;

    if (name === 'cliente_id') {
      setFormulario(prev => ({
        ...prev,
        cliente_id: value,
        mascota_id: ''
      }));

      setMostrarNuevaMascota(false);
      setNuevaMascota(mascotaInicial);
      return;
    }

    setFormulario(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // CAMBIAR DATOS DEL NUEVO CLIENTE
  const cambiarNuevoCliente = (e) => {
    const { name, value } = e.target;

    setNuevoCliente(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // CAMBIAR DATOS DE LA NUEVA MASCOTA
  const cambiarNuevaMascota = (e) => {
    const { name, value } = e.target;

    setNuevaMascota(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // REGISTRAR CLIENTE DESDE LA CITA
  const registrarClienteDesdeCita = async () => {
    if (!nuevoCliente.nombre.trim()) {
      setError('El nombre del cliente es obligatorio.');
      return;
    }

    try {
      setGuardandoCliente(true);
      setError('');

      const datos = await peticion('/clientes', {
        method: 'POST',
        body: JSON.stringify({
          documento: nuevoCliente.documento.trim(),
          nombre: nuevoCliente.nombre.trim(),
          correo: nuevoCliente.correo.trim(),
          telefono: nuevoCliente.telefono.trim(),
          direccion: nuevoCliente.direccion.trim()
        })
      });

      // Agregar el cliente recién creado a la lista
      const clienteCreado = datos;

      setClientes(prev => [
        clienteCreado,
        ...prev.filter(cliente => Number(cliente.id) !== Number(clienteCreado.id))
      ]);

      // Seleccionar automáticamente el cliente
      setFormulario(prev => ({
        ...prev,
        cliente_id: String(clienteCreado.id),
        mascota_id: ''
      }));

      setNuevoCliente(clienteInicial);
      setMostrarNuevoCliente(false);

      // Abrir el registro de mascota
      setMostrarNuevaMascota(true);

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardandoCliente(false);
    }
  };

  // REGISTRAR MASCOTA DESDE LA CITA
  const registrarMascotaDesdeCita = async () => {
    if (!formulario.cliente_id) {
      setError('Primero debes seleccionar o registrar un cliente.');
      return;
    }

    if (!nuevaMascota.nombre.trim()) {
      setError('El nombre de la mascota es obligatorio.');
      return;
    }

    try {
      setGuardandoMascota(true);
      setError('');

      const datos = await peticion('/mascotas', {
        method: 'POST',
        body: JSON.stringify({
          cliente_id: Number(formulario.cliente_id),
          nombre: nuevaMascota.nombre.trim(),
          especie: nuevaMascota.especie.trim(),
          raza: nuevaMascota.raza.trim(),
          edad: nuevaMascota.edad.trim(),
          sexo: nuevaMascota.sexo,
          descripcion: nuevaMascota.descripcion.trim(),
          imagen: nuevaMascota.imagen.trim(),
          estado: nuevaMascota.estado
        })
      });

      // Agregar mascota a la lista
      setMascotas(prev => [
        datos,
        ...prev.filter(mascota => Number(mascota.id) !== Number(datos.id))
      ]);

      // Seleccionar automáticamente la mascota
      setFormulario(prev => ({
        ...prev,
        mascota_id: String(datos.id)
      }));

      setNuevaMascota(mascotaInicial);
      setMostrarNuevaMascota(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardandoMascota(false);
    }
  };

  // GUARDAR CITA
  const guardarCita = async (e) => {
    e.preventDefault();

    if (
      !formulario.cliente_id ||
      !formulario.mascota_id ||
      !formulario.fecha ||
      !formulario.hora
    ) {
      setError('Completa los campos obligatorios.');
      return;
    }

    try {
      setGuardando(true);
      setError('');

      const datos = {
        cliente_id: Number(formulario.cliente_id),
        mascota_id: Number(formulario.mascota_id),
        trabajador_id: formulario.trabajador_id
          ? Number(formulario.trabajador_id)
          : null,
        servicio_id: formulario.servicio_id
          ? Number(formulario.servicio_id)
          : null,
        fecha: formulario.fecha,
        hora: formulario.hora,
        motivo: formulario.motivo,
        estado: formulario.estado
      };

      if (citaEditando) {
        await peticion(`/citas/${citaEditando.id}`, {
          method: 'PUT',
          body: JSON.stringify(datos)
        });
      } else {
        await peticion('/citas', {
          method: 'POST',
          body: JSON.stringify(datos)
        });
      }

      await cargarCitas();

      setFormulario(formularioInicial);
      setCitaEditando(null);
      setModalAbierto(false);

      setMostrarNuevoCliente(false);
      setMostrarNuevaMascota(false);

    } catch (err) {
      setError(err.message);
    } finally {
      setGuardando(false);
    }
  };

  // CANCELAR CITA SIN ELIMINARLA DE MYSQL
  const cancelarCita = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de cancelar esta cita? Se conservará en el historial.'
    );

    if (!confirmar) return;

    try {
      setError('');

      await peticion(`/citas/${id}/cancelar`, {
        method: 'PATCH'
      });

      await cargarCitas();

      if (citaDetalle?.id === id) {
        setCitaDetalle(null);
      }
    } catch (err) {
      setError(err.message);
    }
  };

  // COLOR SEGÚN ESTADO
  const estiloEstado = (estado) => {
    if (estado === 'Confirmada') {
      return 'bg-blue-100 text-blue-700';
    }

    if (estado === 'Completada') {
      return 'bg-green-100 text-green-700';
    }

    if (estado === 'Cancelada') {
      return 'bg-red-100 text-red-700';
    }

    return 'bg-yellow-100 text-yellow-700';
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Citas veterinarias
          </h1>
          <p className="text-gray-500 mt-1">
            Administra las consultas y atenciones veterinarias.
          </p>
        </div>

        <button
          onClick={abrirNuevaCita}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Plus size={20} />
          Nueva cita
        </button>
      </div>

      {/* MENSAJE DE ERROR */}
      {error && !modalAbierto && (
        <div className="mb-6 bg-red-50 border border-red-200 text-red-700 p-4 rounded-xl flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-5 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Total de citas</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {citas.length}
              </h2>
            </div>
            <div className="bg-purple-100 p-3 rounded-xl">
              <CalendarDays className="text-purple-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Citas registradas
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Pendientes</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalPendientes}
              </h2>
            </div>
            <div className="bg-yellow-100 p-3 rounded-xl">
              <Clock className="text-yellow-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-yellow-600 mt-4">
            Esperando confirmación
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Confirmadas</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalConfirmadas}
              </h2>
            </div>
            <div className="bg-blue-100 p-3 rounded-xl">
              <CalendarDays className="text-blue-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-blue-600 mt-4">
            Atención programada
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">Completadas</p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalCompletadas}
              </h2>
            </div>
            <div className="bg-green-100 p-3 rounded-xl">
              <ClipboardList className="text-green-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-green-600 mt-4">
            Atenciones realizadas
          </p>
        </div>

      </div>

      {/* TABLA DE CITAS */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Historial de citas
          </h2>

          <div className="flex flex-col md:flex-row gap-3">

            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
                size={19}
              />

              <input
                type="text"
                value={busqueda}
                onChange={(e) => setBusqueda(e.target.value)}
                placeholder="Buscar por cliente, mascota, veterinario o motivo..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Pendiente">Pendientes</option>
              <option value="Confirmada">Confirmadas</option>
              <option value="Completada">Completadas</option>
              <option value="Cancelada">Canceladas</option>
            </select>

          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">Cliente</th>
                <th className="px-6 py-4">Mascota</th>
                <th className="px-6 py-4">Fecha y hora</th>
                <th className="px-6 py-4">Veterinario</th>
                <th className="px-6 py-4">Servicio</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {cargando ? (
                <tr>
                  <td colSpan="7" className="text-center py-10 text-gray-500">
                    Cargando citas desde la base de datos...
                  </td>
                </tr>
              ) : (
                <>
                  {citasFiltradas.map(cita => (
                    <tr key={cita.id} className="hover:bg-gray-50">

                      <td className="px-6 py-4">
                        <p className="font-semibold text-gray-800">
                          {cita.cliente}
                        </p>
                        <p className="text-xs text-gray-500">
                          {cita.motivo || 'Sin motivo especificado'}
                        </p>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2">
                          <PawPrint size={18} className="text-blue-500" />
                          <div>
                            <p className="font-medium text-gray-800">
                              {cita.mascota}
                            </p>
                            <p className="text-xs text-gray-500">
                              {cita.especie || 'Sin especie'}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-gray-700">{cita.fecha}</p>
                        <p className="text-xs text-gray-500">{cita.hora}</p>
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {cita.veterinario || 'Sin asignar'}
                      </td>

                      <td className="px-6 py-4 text-gray-600">
                        {cita.servicio || 'Sin servicio'}
                      </td>

                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${estiloEstado(cita.estado)}`}>
                          {cita.estado}
                        </span>
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex justify-center gap-2">

                          <button
                            onClick={() => setCitaDetalle(cita)}
                            title="Ver detalles"
                            className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                          >
                            <Eye size={19} />
                          </button>

                          {cita.estado !== 'Cancelada' && (
                            <>
                              <button
                                onClick={() => abrirEditarCita(cita)}
                                title="Editar cita"
                                className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                              >
                                <Pencil size={19} />
                              </button>

                              <button
                                onClick={() => cancelarCita(cita.id)}
                                title="Cancelar cita"
                                className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                              >
                                <Trash2 size={19} />
                              </button>
                            </>
                          )}

                        </div>
                      </td>

                    </tr>
                  ))}

                  {citasFiltradas.length === 0 && (
                    <tr>
                      <td colSpan="7" className="text-center py-10 text-gray-500">
                        No se encontraron citas.
                      </td>
                    </tr>
                  )}
                </>
              )}

            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          Mostrando {citasFiltradas.length} de {citas.length} citas.
        </div>

      </div>

      {/* MODAL REGISTRAR / EDITAR */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {citaEditando ? 'Editar cita' : 'Registrar nueva cita'}
              </h2>

              <button
                type="button"
                onClick={() => {
                  setModalAbierto(false);
                  setError('');
                }}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-xl text-sm flex items-center gap-2">
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <form onSubmit={guardarCita} className="space-y-4">

              {/* CLIENTE */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre del cliente
                </label>

                <select
                  name="cliente_id"
                  value={formulario.cliente_id}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                  disabled={Boolean(citaEditando)}
                >
                  <option value="">Seleccionar cliente existente</option>

                  {clientes.map(cliente => (
                    <option key={cliente.id} value={cliente.id}>
                      {cliente.nombre}
                    </option>
                  ))}
                </select>

                {!citaEditando && (
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarNuevoCliente(!mostrarNuevoCliente);
                      setMostrarNuevaMascota(false);
                      setError('');
                    }}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
                  >
                    <UserPlus size={17} />
                    {mostrarNuevoCliente
                      ? 'Cancelar registro de cliente'
                      : '¿No está registrado? Registrar nuevo cliente'}
                  </button>
                )}
              </div>

              {/* FORMULARIO DE NUEVO CLIENTE */}
              {mostrarNuevoCliente && (
                <div className="border border-blue-200 bg-blue-50 rounded-xl p-4 space-y-3">
                  <h3 className="font-semibold text-blue-800 flex items-center gap-2">
                    <UserPlus size={18} />
                    Datos del nuevo cliente
                  </h3>

                  <input
                    name="nombre"
                    value={nuevoCliente.nombre}
                    onChange={cambiarNuevoCliente}
                    placeholder="Nombre completo *"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />

                  <input
                    name="documento"
                    value={nuevoCliente.documento}
                    onChange={cambiarNuevoCliente}
                    placeholder="Documento de identidad"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <input
                    type="email"
                    name="correo"
                    value={nuevoCliente.correo}
                    onChange={cambiarNuevoCliente}
                    placeholder="Correo electrónico"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <input
                    name="telefono"
                    value={nuevoCliente.telefono}
                    onChange={cambiarNuevoCliente}
                    placeholder="Teléfono"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <input
                    name="direccion"
                    value={nuevoCliente.direccion}
                    onChange={cambiarNuevoCliente}
                    placeholder="Dirección"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  />

                  <button
                    type="button"
                    onClick={registrarClienteDesdeCita}
                    disabled={guardandoCliente}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl disabled:opacity-50"
                  >
                    {guardandoCliente
                      ? 'Registrando cliente...'
                      : 'Guardar cliente y continuar'}
                  </button>
                </div>
              )}

              {/* MASCOTA */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Mascota
                </label>

                <select
                  name="mascota_id"
                  value={formulario.mascota_id}
                  onChange={cambiarFormulario}
                  disabled={!formulario.cliente_id}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  required
                >
                  <option value="">
                    {formulario.cliente_id
                      ? 'Seleccionar mascota'
                      : 'Primero selecciona un cliente'}
                  </option>

                  {mascotasDisponibles.map(mascota => (
                    <option key={mascota.id} value={mascota.id}>
                      {mascota.nombre} ({mascota.especie || 'Sin especie'})
                    </option>
                  ))}
                </select>

                {formulario.cliente_id && mascotasDisponibles.length === 0 && (
                  <p className="text-xs text-orange-600 mt-1">
                    Este cliente todavía no tiene mascotas registradas.
                  </p>
                )}

                {formulario.cliente_id && !citaEditando && (
                  <button
                    type="button"
                    onClick={() => {
                      setMostrarNuevaMascota(!mostrarNuevaMascota);
                      setError('');
                    }}
                    className="mt-2 text-sm text-blue-600 hover:text-blue-800 font-medium flex items-center gap-2"
                  >
                    <PawPrint size={17} />
                    {mostrarNuevaMascota
                      ? 'Cancelar registro de mascota'
                      : 'Registrar nueva mascota'}
                  </button>
                )}
              </div>

              {/* FORMULARIO DE NUEVA MASCOTA */}
              {mostrarNuevaMascota && (
                <div className="border border-green-200 bg-green-50 rounded-xl p-4 space-y-3">
                  <h3 className="font-semibold text-green-800 flex items-center gap-2">
                    <PawPrint size={18} />
                    Datos de la nueva mascota
                  </h3>

                  <input
                    name="nombre"
                    value={nuevaMascota.nombre}
                    onChange={cambiarNuevaMascota}
                    placeholder="Nombre de la mascota *"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                    required
                  />

                  <select
                    name="especie"
                    value={nuevaMascota.especie}
                    onChange={cambiarNuevaMascota}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Seleccionar especie</option>
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Ave">Ave</option>
                    <option value="Conejo">Conejo</option>
                    <option value="Otro">Otro</option>
                  </select>

                  <input
                    name="raza"
                    value={nuevaMascota.raza}
                    onChange={cambiarNuevaMascota}
                    placeholder="Raza"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  />

                  <input
                    name="edad"
                    value={nuevaMascota.edad}
                    onChange={cambiarNuevaMascota}
                    placeholder="Edad (ej. 2 años)"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  />

                  <select
                    name="sexo"
                    value={nuevaMascota.sexo}
                    onChange={cambiarNuevaMascota}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500"
                  >
                    <option value="">Seleccionar sexo</option>
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>

                  <textarea
                    name="descripcion"
                    value={nuevaMascota.descripcion}
                    onChange={cambiarNuevaMascota}
                    placeholder="Descripción u observaciones de la mascota"
                    rows="2"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />

                  <button
                    type="button"
                    onClick={registrarMascotaDesdeCita}
                    disabled={guardandoMascota}
                    className="w-full bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl disabled:opacity-50"
                  >
                    {guardandoMascota
                      ? 'Registrando mascota...'
                      : 'Guardar mascota y continuar'}
                  </button>
                </div>
              )}

              {/* FECHA Y HORA */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Fecha
                  </label>

                  <input
                    type="date"
                    name="fecha"
                    value={formulario.fecha}
                    onChange={cambiarFormulario}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Hora
                  </label>

                  <input
                    type="time"
                    name="hora"
                    value={formulario.hora}
                    onChange={cambiarFormulario}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>

              </div>

              {/* MOTIVO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Motivo de consulta
                </label>

                <textarea
                  name="motivo"
                  value={formulario.motivo}
                  onChange={cambiarFormulario}
                  placeholder="Describe el motivo de la consulta..."
                  rows="3"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                  required
                />
              </div>

              {/* VETERINARIO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Veterinario asignado
                </label>

                <select
                  name="trabajador_id"
                  value={formulario.trabajador_id}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sin asignar</option>

                  {trabajadores.map(trabajador => (
                    <option key={trabajador.id} value={trabajador.id}>
                      {trabajador.nombre}
                      {trabajador.cargo ? ` - ${trabajador.cargo}` : ''}
                    </option>
                  ))}
                </select>
              </div>

              {/* SERVICIO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Servicio veterinario
                </label>

                <select
                  name="servicio_id"
                  value={formulario.servicio_id}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Sin servicio asignado</option>

                  {servicios.map(servicio => (
                    <option key={servicio.id} value={servicio.id}>
                      {servicio.nombre} - Bs. {Number(servicio.precio).toFixed(2)}
                    </option>
                  ))}
                </select>
              </div>

              {/* ESTADO */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Estado de la cita
                </label>

                <select
                  name="estado"
                  value={formulario.estado}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Pendiente">Pendiente</option>
                  <option value="Confirmada">Confirmada</option>
                  <option value="Completada">Completada</option>
                  <option value="Cancelada">Cancelada</option>
                </select>
              </div>

              {/* BOTONES */}
              <div className="flex gap-3 pt-4">

                <button
                  type="button"
                  onClick={() => {
                    setModalAbierto(false);
                    setError('');
                  }}
                  disabled={guardando || guardandoCliente || guardandoMascota}
                  className="flex-1 border border-gray-200 text-gray-600 py-3 rounded-xl hover:bg-gray-50 disabled:opacity-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={
                    guardando ||
                    guardandoCliente ||
                    guardandoMascota ||
                    mostrarNuevoCliente ||
                    mostrarNuevaMascota
                  }
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {guardando
                    ? 'Guardando...'
                    : citaEditando
                      ? 'Guardar cambios'
                      : 'Registrar cita'}
                </button>

              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES */}
      {citaDetalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Detalles de la cita
              </h2>

              <button
                onClick={() => setCitaDetalle(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <User className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Cliente</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.cliente}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <PawPrint className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Mascota</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.mascota} ({citaDetalle.especie})
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Fecha</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.fecha}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Clock className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Hora</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.hora}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Stethoscope className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Veterinario</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.veterinario || 'Sin asignar'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <BriefcaseMedical className="text-blue-600" size={22} />
                <div>
                  <p className="text-sm text-gray-500">Servicio</p>
                  <p className="font-semibold text-gray-800">
                    {citaDetalle.servicio || 'Sin servicio asignado'}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-1">
                  Motivo de consulta
                </p>
                <p className="font-medium text-gray-800">
                  {citaDetalle.motivo || 'Sin motivo especificado'}
                </p>
              </div>

              <div>
                <p className="text-sm text-gray-500 mb-2">Estado</p>
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${estiloEstado(citaDetalle.estado)}`}>
                  {citaDetalle.estado}
                </span>
              </div>

            </div>

            <button
              onClick={() => setCitaDetalle(null)}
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

export default AdminCitas;
