import { useEffect, useState } from 'react';

import {
  History,
  RefreshCw,
  Search,
  LogIn,
  LogOut,
  AlertCircle
} from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');

export default function AdminAccesos() {
  const [logs, setLogs] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState('');
  const [filtroEvento, setFiltroEvento] = useState('Todos');

  async function cargarLogs() {
    try {
      setCargando(true);
      setError('');

      const respuesta = await fetch(
        `${API_BASE_URL}/auth/logs`
      );

      if (!respuesta.ok) {
        throw new Error(
          'No se pudo cargar el historial de accesos.'
        );
      }

      const datos = await respuesta.json();

      setLogs(Array.isArray(datos) ? datos : []);

    } catch (err) {
      setError(
        err.message || 'Error al consultar los accesos.'
      );
    } finally {
      setCargando(false);
    }
  }

  useEffect(() => {
    cargarLogs();
  }, []);

  const logsFiltrados = logs.filter((log) => {
    const texto = busqueda.toLowerCase();

    const coincideBusqueda =
      String(log.usuario_nombre || '').toLowerCase().includes(texto) ||
      String(log.usuario_email || '').toLowerCase().includes(texto) ||
      String(log.ip || '').toLowerCase().includes(texto) ||
      String(log.usuario_rol || '').toLowerCase().includes(texto);

    const coincideEvento =
      filtroEvento === 'Todos' ||
      log.evento === filtroEvento;

    return coincideBusqueda && coincideEvento;
  });

  function formatearFecha(fecha) {
    if (!fecha) return 'No disponible';

    const fechaValida = new Date(
      String(fecha).replace(' ', 'T')
    );

    if (Number.isNaN(fechaValida.getTime())) {
      return String(fecha);
    }

    return fechaValida.toLocaleString('es-BO', {
      dateStyle: 'short',
      timeStyle: 'medium'
    });
  }

  return (
    <div className="p-6 md:p-8 min-h-screen">

      <div className="flex flex-wrap justify-between items-center gap-4 mb-8">

        <div>
          <div className="flex items-center gap-3 mb-2">
            <History
              size={30}
              className="text-blue-600"
            />

            <h1 className="text-2xl md:text-3xl font-bold text-gray-800">
              Registro de accesos
            </h1>
          </div>

          <p className="text-gray-500">
            Historial de ingresos y salidas de los usuarios.
          </p>
        </div>

        <button
          onClick={cargarLogs}
          disabled={cargando}
          className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50"
        >
          <RefreshCw
            size={18}
            className={cargando ? 'animate-spin' : ''}
          />

          Actualizar
        </button>

      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-6">

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">
            Eventos registrados
          </p>

          <p className="text-3xl font-bold text-gray-800 mt-2">
            {logs.length}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">
            Ingresos
          </p>

          <p className="text-3xl font-bold text-green-600 mt-2">
            {logs.filter((log) => log.evento === 'Ingreso').length}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-sm p-5">
          <p className="text-sm text-gray-500">
            Salidas
          </p>

          <p className="text-3xl font-bold text-red-600 mt-2">
            {logs.filter((log) => log.evento === 'Salida').length}
          </p>
        </div>

      </div>

      <div className="bg-white rounded-xl shadow-sm p-5 mb-6">

        <div className="flex flex-col md:flex-row gap-4">

          <div className="relative flex-1">

            <Search
              size={19}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por usuario, correo, IP o rol..."
              className="w-full border border-gray-300 rounded-lg pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            />

          </div>

          <select
            value={filtroEvento}
            onChange={(e) => setFiltroEvento(e.target.value)}
            className="border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="Todos">Todos los eventos</option>
            <option value="Ingreso">Ingresos</option>
            <option value="Salida">Salidas</option>
          </select>

        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg mb-6 flex items-center gap-2">
          <AlertCircle size={20} />
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm overflow-hidden">

        <div className="p-5 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">
            Historial de actividad
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {logsFiltrados.length} registro(s) encontrados.
          </p>
        </div>

        {cargando ? (
          <div className="p-10 text-center text-gray-500">
            Cargando registros...
          </div>
        ) : logsFiltrados.length === 0 ? (
          <div className="p-10 text-center text-gray-500">
            No se encontraron registros de acceso.
          </div>
        ) : (
          <div className="overflow-x-auto">

            <table className="w-full text-sm text-left">

              <thead className="bg-gray-50 text-gray-600 uppercase text-xs">
                <tr>
                  <th className="px-5 py-4">Usuario</th>
                  <th className="px-5 py-4">Rol</th>
                  <th className="px-5 py-4">IP</th>
                  <th className="px-5 py-4">Evento</th>
                  <th className="px-5 py-4">Navegador</th>
                  <th className="px-5 py-4">Fecha y hora</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">

                {logsFiltrados.map((log) => (
                  <tr
                    key={log.id}
                    className="hover:bg-gray-50"
                  >

                    <td className="px-5 py-4">
                      <p className="font-semibold text-gray-800">
                        {log.usuario_nombre}
                      </p>

                      <p className="text-gray-500 text-xs">
                        {log.usuario_email}
                      </p>
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {log.usuario_rol}
                    </td>

                    <td className="px-5 py-4 text-gray-600">
                      {log.ip}
                    </td>

                    <td className="px-5 py-4">
                      {log.evento === 'Ingreso' ? (
                        <span className="inline-flex items-center gap-1 bg-green-100 text-green-700 px-3 py-1 rounded-full font-medium">
                          <LogIn size={14} />
                          Ingreso
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 px-3 py-1 rounded-full font-medium">
                          <LogOut size={14} />
                          Salida
                        </span>
                      )}
                    </td>

                    <td className="px-5 py-4 text-gray-600 max-w-xs">
                      <span className="block truncate" title={log.browser}>
                        {log.browser || 'No disponible'}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-gray-600 whitespace-nowrap">
                      {formatearFecha(log.fecha_hora)}
                    </td>

                  </tr>
                ))}

              </tbody>
            </table>

          </div>
        )}

      </div>
    </div>
  );
}