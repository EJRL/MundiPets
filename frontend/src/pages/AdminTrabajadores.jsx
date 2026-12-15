
import { useState, useEffect } from 'react';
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
  Briefcase,
  CalendarDays,
  ShieldCheck,
  UserCheck
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

const API_URL = `${API_BASE_URL}/trabajadores`;

function AdminTrabajadores() {
  const formularioInicial = {
    nombre: '',
    correo: '',
    telefono: '',
    direccion: '',
    cargo: 'Vendedor',
    rol: 'Trabajador',
    fechaIngreso: new Date().toISOString().split('T')[0],
    estado: 'Activo',
    password: ''
  };

  const [trabajadores, setTrabajadores] = useState([]);
  const [busqueda, setBusqueda] = useState('');
  const [filtroEstado, setFiltroEstado] = useState('Todos');
  const [modalAbierto, setModalAbierto] = useState(false);
  const [trabajadorEditando, setTrabajadorEditando] = useState(null);
  const [trabajadorDetalle, setTrabajadorDetalle] = useState(null);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [cargando, setCargando] = useState(true);
  const [guardando, setGuardando] = useState(false);

  // CONVERTIR RESPUESTA DEL BACKEND
  const adaptarTrabajador = (trabajador) => ({
    ...trabajador,
    correo: trabajador.correo || '',
    telefono: trabajador.telefono || '',
    direccion: trabajador.direccion || '',
    cargo: trabajador.cargo || '',
    rol: 'Trabajador',
    fechaIngreso: trabajador.fechaIngreso
      ? String(trabajador.fechaIngreso).slice(0, 10)
      : '',
    estado: trabajador.estado || 'Activo'
  });

  // CARGAR TRABAJADORES DESDE MYSQL
  const cargarTrabajadores = async () => {
    try {
      const respuesta = await fetch(API_URL);

      if (!respuesta.ok) {
        throw new Error('No se pudieron cargar los trabajadores.');
      }

      const datos = await respuesta.json();

      setTrabajadores(datos.map(adaptarTrabajador));
    } catch (error) {
      console.error('Error al cargar trabajadores:', error);
      alert(error.message || 'Error al conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  };

  useEffect(() => {
    cargarTrabajadores();
  }, []);

  // OBTENER MENSAJE DE ERROR DEL BACKEND
  const obtenerMensajeError = async (respuesta) => {
    try {
      const datos = await respuesta.json();

      if (Array.isArray(datos.message)) {
        return datos.message.join('\n');
      }

      return datos.message || 'Ocurrió un error en el servidor.';
    } catch {
      return 'Ocurrió un error en el servidor.';
    }
  };

  // BÚSQUEDA Y FILTROS
  const trabajadoresFiltrados = trabajadores.filter(trabajador => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      (trabajador.nombre || '').toLowerCase().includes(texto) ||
      (trabajador.correo || '').toLowerCase().includes(texto) ||
      (trabajador.telefono || '').includes(busqueda) ||
      (trabajador.cargo || '').toLowerCase().includes(texto);

    const coincideEstado =
      filtroEstado === 'Todos' ||
      trabajador.estado === filtroEstado;

    return coincideBusqueda && coincideEstado;
  });

  // RESUMEN
  const totalActivos = trabajadores.filter(
    trabajador => trabajador.estado === 'Activo'
  ).length;

  const totalInactivos = trabajadores.filter(
    trabajador => trabajador.estado === 'Inactivo'
  ).length;

  // ABRIR FORMULARIO PARA NUEVO TRABAJADOR
  const abrirNuevoTrabajador = () => {
    setTrabajadorEditando(null);

    setFormulario({
      ...formularioInicial,
      fechaIngreso: new Date().toISOString().split('T')[0]
    });

    setModalAbierto(true);
  };

  // ABRIR FORMULARIO PARA EDITAR
  const abrirEditarTrabajador = (trabajador) => {
    setTrabajadorEditando(trabajador);

    setFormulario({
      nombre: trabajador.nombre || '',
      correo: trabajador.correo || '',
      telefono: trabajador.telefono || '',
      direccion: trabajador.direccion || '',
      cargo: trabajador.cargo || 'Vendedor',
      rol: 'Trabajador',
      fechaIngreso: trabajador.fechaIngreso || '',
      estado: trabajador.estado || 'Activo',
      password: ''
    });

    setModalAbierto(true);
  };

  // CAMBIAR DATOS DEL FORMULARIO
  const cambiarFormulario = (e) => {
    const { name, value } = e.target;

    setFormulario(previo => ({
      ...previo,
      [name]: value
    }));
  };

  // GUARDAR TRABAJADOR EN MYSQL
  const guardarTrabajador = async (e) => {
    e.preventDefault();

    if (!formulario.nombre.trim() || !formulario.correo.trim()) {
      alert('El nombre y el correo son obligatorios.');
      return;
    }

    if (!trabajadorEditando && formulario.password.length < 8) {
      alert('La contraseña inicial debe tener al menos 8 caracteres.');
      return;
    }

    setGuardando(true);

    try {
      const datosTrabajador = {
        nombre: formulario.nombre.trim(),
        correo: formulario.correo.trim().toLowerCase(),
        telefono: formulario.telefono.trim(),
        direccion: formulario.direccion.trim(),
        cargo: formulario.cargo,
        fechaIngreso: formulario.fechaIngreso,
        estado: formulario.estado
      };

      let respuesta;

      if (trabajadorEditando) {
        // EDITAR
        respuesta = await fetch(
          `${API_URL}/${trabajadorEditando.id}`,
          {
            method: 'PUT',
            headers: {
              'Content-Type': 'application/json'
            },
            body: JSON.stringify(datosTrabajador)
          }
        );
      } else {
        // REGISTRAR Y CREAR CUENTA
        respuesta = await fetch(API_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            ...datosTrabajador,
            password: formulario.password
          })
        });
      }

      if (!respuesta.ok) {
        throw new Error(await obtenerMensajeError(respuesta));
      }

      alert(
        trabajadorEditando
          ? 'Trabajador actualizado correctamente.'
          : 'Trabajador registrado y cuenta creada correctamente.'
      );

      setModalAbierto(false);
      setTrabajadorEditando(null);
      setFormulario(formularioInicial);

      await cargarTrabajadores();

    } catch (error) {
      console.error('Error al guardar trabajador:', error);
      alert(error.message || 'No se pudo guardar el trabajador.');
    } finally {
      setGuardando(false);
    }
  };

  // DESACTIVAR TRABAJADOR
  const eliminarTrabajador = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de desactivar este trabajador? Su registro se conservará, pero ya no podrá acceder al sistema.'
    );

    if (!confirmar) return;

    try {
      const respuesta = await fetch(`${API_URL}/${id}`, {
        method: 'DELETE'
      });

      if (!respuesta.ok) {
        throw new Error(await obtenerMensajeError(respuesta));
      }

      alert('Trabajador desactivado correctamente.');

      if (trabajadorDetalle?.id === id) {
        setTrabajadorDetalle(null);
      }

      await cargarTrabajadores();

    } catch (error) {
      console.error('Error al desactivar trabajador:', error);
      alert(error.message || 'No se pudo desactivar el trabajador.');
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 p-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            Gestión de trabajadores
          </h1>
          <p className="text-gray-500 mt-1">
            Administra el personal de MundiPets.
          </p>
        </div>

        <button
          onClick={abrirNuevoTrabajador}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center justify-center gap-2 transition"
        >
          <Plus size={20} />
          Nuevo trabajador
        </button>
      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 mb-8">

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Total de trabajadores
              </p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {trabajadores.length}
              </h2>
            </div>

            <div className="bg-blue-100 p-3 rounded-xl">
              <Users className="text-blue-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Personal registrado
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Trabajadores activos
              </p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalActivos}
              </h2>
            </div>

            <div className="bg-green-100 p-3 rounded-xl">
              <UserCheck className="text-green-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-green-600 mt-4">
            Personal habilitado
          </p>
        </div>

        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          <div className="flex justify-between items-center">
            <div>
              <p className="text-gray-500 text-sm">
                Trabajadores inactivos
              </p>
              <h2 className="text-3xl font-bold text-gray-800 mt-2">
                {totalInactivos}
              </h2>
            </div>

            <div className="bg-orange-100 p-3 rounded-xl">
              <ShieldCheck className="text-orange-600" size={26} />
            </div>
          </div>
          <p className="text-sm text-gray-500 mt-4">
            Personal no habilitado
          </p>
        </div>

      </div>

      {/* TABLA */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">

        <div className="p-6 border-b border-gray-100">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            Lista de trabajadores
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
                placeholder="Buscar por nombre, correo, teléfono o cargo..."
                className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <select
              value={filtroEstado}
              onChange={(e) => setFiltroEstado(e.target.value)}
              className="border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="Todos">Todos los estados</option>
              <option value="Activo">Activos</option>
              <option value="Inactivo">Inactivos</option>
            </select>

          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left">

            <thead className="bg-gray-50 text-gray-500 text-sm">
              <tr>
                <th className="px-6 py-4">Trabajador</th>
                <th className="px-6 py-4">Cargo</th>
                <th className="px-6 py-4">Correo</th>
                <th className="px-6 py-4">Rol</th>
                <th className="px-6 py-4">Estado</th>
                <th className="px-6 py-4 text-center">Acciones</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">

              {cargando ? (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-500">
                    Cargando trabajadores...
                  </td>
                </tr>
              ) : (
                trabajadoresFiltrados.map(trabajador => (
                  <tr key={trabajador.id} className="hover:bg-gray-50">

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold">
                          {trabajador.nombre.charAt(0).toUpperCase()}
                        </div>

                        <div>
                          <p className="font-semibold text-gray-800">
                            {trabajador.nombre}
                          </p>
                          <p className="text-xs text-gray-500">
                            {trabajador.telefono}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {trabajador.cargo}
                    </td>

                    <td className="px-6 py-4 text-gray-600">
                      {trabajador.correo}
                    </td>

                    <td className="px-6 py-4">
                      <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-xs font-semibold">
                        {trabajador.rol}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                        trabajador.estado === 'Activo'
                          ? 'bg-green-100 text-green-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}>
                        {trabajador.estado}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex justify-center gap-2">

                        <button
                          onClick={() => setTrabajadorDetalle(trabajador)}
                          title="Ver detalles"
                          className="p-2 rounded-lg text-blue-600 hover:bg-blue-50"
                        >
                          <Eye size={19} />
                        </button>

                        <button
                          onClick={() => abrirEditarTrabajador(trabajador)}
                          title="Editar trabajador"
                          className="p-2 rounded-lg text-green-600 hover:bg-green-50"
                        >
                          <Pencil size={19} />
                        </button>

                        <button
                          onClick={() => eliminarTrabajador(trabajador.id)}
                          title="Desactivar trabajador"
                          className="p-2 rounded-lg text-red-600 hover:bg-red-50"
                        >
                          <Trash2 size={19} />
                        </button>

                      </div>
                    </td>

                  </tr>
                ))
              )}

              {!cargando && trabajadoresFiltrados.length === 0 && (
                <tr>
                  <td colSpan="6" className="text-center py-10 text-gray-500">
                    No se encontraron trabajadores.
                  </td>
                </tr>
              )}

            </tbody>
          </table>
        </div>

        <div className="p-4 border-t border-gray-100 text-sm text-gray-500">
          Mostrando {trabajadoresFiltrados.length} de {trabajadores.length} trabajadores.
        </div>

      </div>

      {/* MODAL REGISTRAR / EDITAR */}
      {modalAbierto && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                {trabajadorEditando
                  ? 'Editar trabajador'
                  : 'Registrar trabajador'}
              </h2>

              <button
                onClick={() => setModalAbierto(false)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <form onSubmit={guardarTrabajador} className="space-y-4">

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Nombre completo
                </label>
                <input
                  type="text"
                  name="nombre"
                  value={formulario.nombre}
                  onChange={cambiarFormulario}
                  placeholder="Ej. Ana Rodríguez"
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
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
                  placeholder="ejemplo@mundipets.com"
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Cargo
                </label>
                <select
                  name="cargo"
                  value={formulario.cargo}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="Vendedor">Vendedor</option>
                  <option value="Veterinario">Veterinario</option>
                  <option value="Encargado de inventario">
                    Encargado de inventario
                  </option>
                  <option value="Recepcionista">Recepcionista</option>
                  <option value="Administrador">Administrador</option>
                  <option value="Otro">Otro</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Rol de acceso
                </label>
                <input
                  type="text"
                  value="Trabajador"
                  readOnly
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 bg-gray-100 text-gray-600 outline-none"
                />
                <p className="text-xs text-gray-400 mt-1">
                  Los trabajadores tendrán acceso al panel de trabajador.
                </p>
              </div>

              {!trabajadorEditando && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña inicial
                  </label>
                  <input
                    type="password"
                    name="password"
                    value={formulario.password}
                    onChange={cambiarFormulario}
                    placeholder="Mínimo 8 caracteres"
                    minLength={8}
                    autoComplete="new-password"
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                  <p className="text-xs text-gray-400 mt-1">
                    Se utilizará para crear la cuenta de acceso del trabajador.
                  </p>
                </div>
              )}

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Fecha de contratación
                </label>
                <input
                  type="date"
                  name="fechaIngreso"
                  value={formulario.fechaIngreso}
                  onChange={cambiarFormulario}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>

              {trabajadorEditando && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Estado
                  </label>
                  <select
                    name="estado"
                    value={formulario.estado}
                    onChange={cambiarFormulario}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="Activo">Activo</option>
                    <option value="Inactivo">Inactivo</option>
                  </select>
                </div>
              )}

              <div className="flex gap-3 pt-4">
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
                  disabled={guardando}
                  className="flex-1 bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 disabled:opacity-50"
                >
                  {guardando
                    ? 'Guardando...'
                    : trabajadorEditando
                      ? 'Guardar cambios'
                      : 'Registrar trabajador'}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* MODAL DETALLES */}
      {trabajadorDetalle && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">

          <div className="bg-white rounded-2xl w-full max-w-md p-6 max-h-[90vh] overflow-y-auto">

            <div className="flex justify-between items-center mb-6">
              <h2 className="text-xl font-bold text-gray-800">
                Información del trabajador
              </h2>

              <button
                onClick={() => setTrabajadorDetalle(null)}
                className="text-gray-500 hover:text-gray-800"
              >
                <X size={23} />
              </button>
            </div>

            <div className="flex flex-col items-center mb-6">
              <div className="w-20 h-20 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-3xl font-bold">
                {trabajadorDetalle.nombre.charAt(0).toUpperCase()}
              </div>

              <h3 className="text-xl font-bold text-gray-800 mt-3">
                {trabajadorDetalle.nombre}
              </h3>

              <p className="text-sm text-gray-500">
                {trabajadorDetalle.cargo}
              </p>
            </div>

            <div className="space-y-5">

              <div className="flex items-center gap-3">
                <Mail className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">Correo electrónico</p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.correo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Phone className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">Teléfono</p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.telefono}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <MapPin className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">Dirección</p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.direccion}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Briefcase className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">Cargo</p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.cargo}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <ShieldCheck className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">Rol de acceso</p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.rol}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <CalendarDays className="text-blue-600" size={21} />
                <div>
                  <p className="text-sm text-gray-500">
                    Fecha de contratación
                  </p>
                  <p className="font-medium text-gray-800">
                    {trabajadorDetalle.fechaIngreso}
                  </p>
                </div>
              </div>

              <div>
                <p className="text-sm text-gray-500">Estado</p>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-xs font-semibold ${
                  trabajadorDetalle.estado === 'Activo'
                    ? 'bg-green-100 text-green-700'
                    : 'bg-gray-100 text-gray-600'
                }`}>
                  {trabajadorDetalle.estado}
                </span>
              </div>

            </div>

            <button
              onClick={() => setTrabajadorDetalle(null)}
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

export default AdminTrabajadores;
