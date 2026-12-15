
import { useMemo, useState } from 'react';

import {
  PawPrint,
  Plus,
  Search,
  Pencil,
  Trash2,
  X,
  Dog,
  Cat,
  Heart,
  RefreshCw,
  Image as ImageIcon,
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

const formularioInicial = {
  nombre: '',
  especie: 'Perro',
  raza: '',
  edad: '',
  sexo: 'Macho',
  estado: 'Disponible',
  imagen: '',
  descripcion: '',
  cliente_id: null,
};

function AdminMascotas() {
  const {
    mascotas,
    crearMascota,
    actualizarMascota,
    eliminarMascota: eliminarMascotaContexto,
    mascotasCargando,
    mascotasError,
  } = useInventario();

  const [busqueda, setBusqueda] = useState('');
  const [filtroEspecie, setFiltroEspecie] = useState('Todas');
  const [filtroEstado, setFiltroEstado] = useState('Todos');

  const [modalAbierto, setModalAbierto] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [mascotaSeleccionada, setMascotaSeleccionada] = useState(null);

  const [formulario, setFormulario] = useState(formularioInicial);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(null);

  const mascotasFiltradas = useMemo(() => {
    return mascotas.filter((mascota) => {
      const texto = busqueda.toLowerCase().trim();

      const coincideBusqueda =
        mascota.nombre?.toLowerCase().includes(texto) ||
        mascota.raza?.toLowerCase().includes(texto) ||
        String(mascota.id).includes(texto);

      const coincideEspecie =
        filtroEspecie === 'Todas' ||
        mascota.especie === filtroEspecie;

      const coincideEstado =
        filtroEstado === 'Todos' ||
        mascota.estado === filtroEstado;

      return coincideBusqueda && coincideEspecie && coincideEstado;
    });
  }, [mascotas, busqueda, filtroEspecie, filtroEstado]);

  const totalMascotas = mascotas.length;

  const disponibles = mascotas.filter(
    (mascota) => mascota.estado === 'Disponible'
  ).length;

  const adoptadas = mascotas.filter(
    (mascota) => mascota.estado === 'Adoptada'
  ).length;

  const noDisponibles = mascotas.filter(
    (mascota) => mascota.estado === 'No disponible'
  ).length;

  const abrirNuevo = () => {
    setFormulario(formularioInicial);
    setMascotaSeleccionada(null);
    setModoEdicion(false);
    setModalAbierto(true);
  };

  const abrirEditar = (mascota) => {
    setFormulario({
      nombre: mascota.nombre || '',
      especie: mascota.especie || 'Perro',
      raza: mascota.raza || '',
      edad: mascota.edad || '',
      sexo: mascota.sexo || 'Macho',
      estado: mascota.estado || 'Disponible',
      imagen: mascota.imagen || '',
      descripcion: mascota.descripcion || '',
      cliente_id: mascota.cliente_id || null,
    });

    setMascotaSeleccionada(mascota);
    setModoEdicion(true);
    setModalAbierto(true);
  };

  const manejarCambio = (e) => {
    const { name, value } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  };

  const guardarMascota = async (e) => {
    e.preventDefault();

    if (!formulario.nombre.trim()) {
      alert('Debes ingresar el nombre de la mascota.');
      return;
    }

    const datosMascota = {
      ...formulario,
      nombre: formulario.nombre.trim(),
      cliente_id: formulario.cliente_id || null,
    };

    try {
      setGuardando(true);

      if (modoEdicion && mascotaSeleccionada) {
        await actualizarMascota(
          mascotaSeleccionada.id,
          datosMascota
        );

        alert('Mascota actualizada correctamente.');
      } else {
        await crearMascota(datosMascota);

        alert('Mascota registrada correctamente.');
      }

      setModalAbierto(false);
      setFormulario(formularioInicial);
      setMascotaSeleccionada(null);
    } catch (error) {
      console.error('Error al guardar mascota:', error);

      alert(
        error.message || 'No se pudo guardar la mascota.'
      );
    } finally {
      setGuardando(false);
    }
  };

  const eliminarMascota = async (id) => {
    const confirmar = window.confirm(
      '¿Estás seguro de que deseas eliminar esta mascota?'
    );

    if (!confirmar) return;

    try {
      setEliminando(id);

      await eliminarMascotaContexto(id);

      alert('Mascota eliminada correctamente.');
    } catch (error) {
      console.error('Error al eliminar mascota:', error);

      alert(
        error.message || 'No se pudo eliminar la mascota.'
      );
    } finally {
      setEliminando(null);
    }
  };

  const cerrarModal = () => {
    if (guardando) return;

    setModalAbierto(false);
    setFormulario(formularioInicial);
    setMascotaSeleccionada(null);
  };

  const obtenerColorEstado = (estado) => {
    switch (estado) {
      case 'Disponible':
        return 'bg-green-100 text-green-700';

      case 'Adoptada':
        return 'bg-blue-100 text-blue-700';

      case 'No disponible':
        return 'bg-red-100 text-red-700';

      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  return (
    <div className="space-y-6">

      {/* ENCABEZADO */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-800">
            Gestión de mascotas
          </h1>

          <p className="mt-1 text-sm text-gray-500">
            Administra, registra y consulta las mascotas de MundiPets.
          </p>
        </div>

        <button
          onClick={abrirNuevo}
          className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-orange-600"
        >
          <Plus size={20} />
          Registrar mascota
        </button>
      </div>

      {/* TARJETAS DE RESUMEN */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Total mascotas</p>
              <h2 className="mt-2 text-3xl font-bold text-gray-800">
                {totalMascotas}
              </h2>
            </div>

            <div className="rounded-xl bg-orange-100 p-3 text-orange-600">
              <PawPrint size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Disponibles</p>
              <h2 className="mt-2 text-3xl font-bold text-green-600">
                {disponibles}
              </h2>
            </div>

            <div className="rounded-xl bg-green-100 p-3 text-green-600">
              <Heart size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">Adoptadas</p>
              <h2 className="mt-2 text-3xl font-bold text-blue-600">
                {adoptadas}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-100 p-3 text-blue-600">
              <PawPrint size={25} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">No disponibles</p>
              <h2 className="mt-2 text-3xl font-bold text-red-600">
                {noDisponibles}
              </h2>
            </div>

            <div className="rounded-xl bg-red-100 p-3 text-red-600">
              <PawPrint size={25} />
            </div>
          </div>
        </div>

      </div>

      {/* BUSCADOR Y FILTROS */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              size={20}
            />

            <input
              type="text"
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar por nombre, raza o ID..."
              className="w-full rounded-xl border border-gray-200 py-3 pl-10 pr-4 outline-none transition focus:border-orange-400"
            />
          </div>

          <select
            value={filtroEspecie}
            onChange={(e) => setFiltroEspecie(e.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
          >
            <option value="Todas">Todas las especies</option>
            <option value="Perro">Perros</option>
            <option value="Gato">Gatos</option>
            <option value="Otro">Otros</option>
          </select>

          <select
            value={filtroEstado}
            onChange={(e) => setFiltroEstado(e.target.value)}
            className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
          >
            <option value="Todos">Todos los estados</option>
            <option value="Disponible">Disponible</option>
            <option value="Adoptada">Adoptada</option>
            <option value="No disponible">No disponible</option>
          </select>

        </div>
      </div>

      {/* LISTADO */}
      <div className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">

        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-gray-800">
              Listado de mascotas
            </h2>

            <p className="text-sm text-gray-500">
              {mascotasFiltradas.length} mascota(s) encontradas
            </p>
          </div>

          <button
            onClick={() => window.location.reload()}
            title="Actualizar página"
            className="rounded-lg p-2 text-gray-500 transition hover:bg-gray-100 hover:text-orange-500"
          >
            <RefreshCw size={20} />
          </button>
        </div>

        {mascotasCargando ? (
          <div className="flex flex-col items-center justify-center py-16 text-gray-500">
            <RefreshCw size={32} className="mb-3 animate-spin text-orange-500" />
            <p>Cargando mascotas...</p>
          </div>
        ) : mascotasError ? (
          <div className="rounded-xl bg-red-50 p-5 text-center text-red-600">
            <p className="font-semibold">
              No se pudieron cargar las mascotas.
            </p>
            <p className="mt-1 text-sm">{mascotasError}</p>
          </div>
        ) : mascotasFiltradas.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-16 text-center">
            <PawPrint size={45} className="mb-3 text-gray-300" />

            <h3 className="font-semibold text-gray-700">
              No hay mascotas para mostrar
            </h3>

            <p className="mt-1 text-sm text-gray-500">
              Registra una mascota o modifica los filtros de búsqueda.
            </p>
          </div>
        ) : (

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 xl:grid-cols-3">

            {mascotasFiltradas.map((mascota) => (

              <div
                key={mascota.id}
                className="overflow-hidden rounded-2xl border border-gray-100 transition hover:shadow-md"
              >

                <div className="relative h-48 bg-orange-50">
                  {mascota.imagen ? (
                    <img
                      src={mascota.imagen}
                      alt={mascota.nombre}
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-orange-300">
                      <PawPrint size={65} />
                    </div>
                  )}

                  <span
                    className={`absolute right-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${obtenerColorEstado(mascota.estado)}`}
                  >
                    {mascota.estado}
                  </span>
                </div>

                <div className="space-y-3 p-4">

                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-gray-800">
                        {mascota.nombre}
                      </h3>

                      <p className="text-sm text-gray-500">
                        ID: {mascota.id}
                      </p>
                    </div>

                    <div className="rounded-lg bg-orange-100 p-2 text-orange-600">
                      {mascota.especie === 'Gato' ? (
                        <Cat size={22} />
                      ) : (
                        <Dog size={22} />
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-sm">
                    <div>
                      <p className="text-gray-400">Especie</p>
                      <p className="font-medium text-gray-700">
                        {mascota.especie || 'No especificada'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Raza</p>
                      <p className="font-medium text-gray-700">
                        {mascota.raza || 'No especificada'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Edad</p>
                      <p className="font-medium text-gray-700">
                        {mascota.edad || 'No especificada'}
                      </p>
                    </div>

                    <div>
                      <p className="text-gray-400">Sexo</p>
                      <p className="font-medium text-gray-700">
                        {mascota.sexo || 'No especificado'}
                      </p>
                    </div>
                  </div>

                  {mascota.descripcion && (
                    <p className="border-t border-gray-100 pt-3 text-sm text-gray-500">
                      {mascota.descripcion}
                    </p>
                  )}

                  <div className="flex gap-2 border-t border-gray-100 pt-3">

                    <button
                      onClick={() => abrirEditar(mascota)}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-50 py-2 text-sm font-semibold text-blue-600 transition hover:bg-blue-100"
                    >
                      <Pencil size={16} />
                      Editar
                    </button>

                    <button
                      onClick={() => eliminarMascota(mascota.id)}
                      disabled={eliminando === mascota.id}
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-red-50 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2 size={16} />
                      {eliminando === mascota.id ? 'Eliminando...' : 'Eliminar'}
                    </button>

                  </div>

                </div>
              </div>

            ))}

          </div>
        )}

      </div>

      {/* MODAL DE REGISTRO Y EDICIÓN */}
      {modalAbierto && (

        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/50 p-4">

          <div className="my-8 w-full max-w-2xl rounded-2xl bg-white shadow-xl">

            <div className="flex items-center justify-between border-b border-gray-100 p-5">

              <div>
                <h2 className="text-xl font-bold text-gray-800">
                  {modoEdicion ? 'Editar mascota' : 'Registrar mascota'}
                </h2>

                <p className="mt-1 text-sm text-gray-500">
                  Completa los datos de la mascota.
                </p>
              </div>

              <button
                onClick={cerrarModal}
                disabled={guardando}
                className="rounded-lg p-2 text-gray-400 transition hover:bg-gray-100 hover:text-gray-700"
              >
                <X size={22} />
              </button>

            </div>

            <form onSubmit={guardarMascota} className="space-y-5 p-5">

              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Nombre *
                  </label>

                  <input
                    type="text"
                    name="nombre"
                    value={formulario.nombre}
                    onChange={manejarCambio}
                    placeholder="Ej. Luna"
                    required
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Especie
                  </label>

                  <select
                    name="especie"
                    value={formulario.especie}
                    onChange={manejarCambio}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  >
                    <option value="Perro">Perro</option>
                    <option value="Gato">Gato</option>
                    <option value="Otro">Otro</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Raza
                  </label>

                  <input
                    type="text"
                    name="raza"
                    value={formulario.raza}
                    onChange={manejarCambio}
                    placeholder="Ej. Labrador"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Edad
                  </label>

                  <input
                    type="text"
                    name="edad"
                    value={formulario.edad}
                    onChange={manejarCambio}
                    placeholder="Ej. 2 años"
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Sexo
                  </label>

                  <select
                    name="sexo"
                    value={formulario.sexo}
                    onChange={manejarCambio}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  >
                    <option value="Macho">Macho</option>
                    <option value="Hembra">Hembra</option>
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-semibold text-gray-700">
                    Estado
                  </label>

                  <select
                    name="estado"
                    value={formulario.estado}
                    onChange={manejarCambio}
                    className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                  >
                    <option value="Disponible">Disponible</option>
                    <option value="Adoptada">Adoptada</option>
                    <option value="No disponible">No disponible</option>
                  </select>
                </div>

              </div>

              <div>
                <label className="mb-2 flex items-center gap-2 text-sm font-semibold text-gray-700">
                  <ImageIcon size={17} />
                  URL de imagen
                </label>

                <input
                  type="text"
                  name="imagen"
                  value={formulario.imagen}
                  onChange={manejarCambio}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-semibold text-gray-700">
                  Descripción
                </label>

                <textarea
                  name="descripcion"
                  value={formulario.descripcion}
                  onChange={manejarCambio}
                  rows="3"
                  placeholder="Escribe información sobre la mascota..."
                  className="w-full resize-none rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-400"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 border-t border-gray-100 pt-5 sm:flex-row sm:justify-end">

                <button
                  type="button"
                  onClick={cerrarModal}
                  disabled={guardando}
                  className="rounded-xl border border-gray-200 px-5 py-3 font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Cancelar
                </button>

                <button
                  type="submit"
                  disabled={guardando}
                  className="flex items-center justify-center gap-2 rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {guardando ? (
                    <>
                      <RefreshCw size={18} className="animate-spin" />
                      Guardando...
                    </>
                  ) : (
                    <>
                      <Plus size={18} />
                      {modoEdicion ? 'Guardar cambios' : 'Registrar mascota'}
                    </>
                  )}
                </button>

              </div>

            </form>

          </div>
        </div>
      )}

    </div>
  );
}

export default AdminMascotas;
