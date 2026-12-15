
import { useState } from 'react';
import { Link } from 'react-router-dom';

import {
  PawPrint,
  Heart,
  Search,
  RefreshCw,
} from 'lucide-react';

import { useInventario } from '../context/useInventario';

export default function CatalogoMascotas() {
  const {
    mascotas,
    mascotasCargando,
    mascotasError,
  } = useInventario();

  const [filtro, setFiltro] = useState('Todos');
  const [busqueda, setBusqueda] = useState('');

  // Mostrar solamente mascotas disponibles
  const mascotasDisponibles = mascotas.filter(
    (mascota) => mascota.estado === 'Disponible'
  );

  // Aplicar filtros y búsqueda
  const mascotasFiltradas = mascotasDisponibles.filter((mascota) => {
    const coincideEspecie =
      filtro === 'Todos' || mascota.especie === filtro;

    const texto = busqueda.toLowerCase().trim();

    const coincideBusqueda =
      mascota.nombre?.toLowerCase().includes(texto) ||
      mascota.raza?.toLowerCase().includes(texto) ||
      String(mascota.id).includes(texto);

    return coincideEspecie && coincideBusqueda;
  });

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-12">

      <div className="max-w-7xl mx-auto">

        {/* ENCABEZADO */}
        <div className="text-center mb-10">

          <PawPrint
            size={50}
            className="mx-auto text-blue-600 mb-4"
          />

          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            Encuentra a tu nuevo mejor amigo
          </h1>

          <p className="text-gray-600 text-lg">
            Conoce a las mascotas que buscan un hogar lleno de amor.
          </p>

        </div>

        {/* BUSCADOR */}
        <div className="max-w-xl mx-auto mb-6">

          <div className="flex items-center bg-white border border-gray-200 rounded-xl px-4 py-3 shadow-sm">

            <Search className="text-gray-400 mr-3" />

            <input
              type="text"
              placeholder="Buscar por nombre, raza o ID..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              className="w-full outline-none text-gray-700"
            />

          </div>

        </div>

        {/* FILTROS */}
        <div className="flex justify-center gap-3 mb-10 flex-wrap">

          {['Todos', 'Perro', 'Gato'].map((opcion) => (

            <button
              key={opcion}
              onClick={() => setFiltro(opcion)}
              className={`px-6 py-2 rounded-lg font-semibold transition ${
                filtro === opcion
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 border border-gray-200 hover:bg-blue-50'
              }`}
            >
              {opcion === 'Todos'
                ? 'Todas'
                : opcion === 'Perro'
                  ? 'Perros'
                  : 'Gatos'}
            </button>

          ))}

        </div>

        {/* CARGANDO */}
        {mascotasCargando && (

          <div className="text-center py-16">

            <RefreshCw
              size={35}
              className="mx-auto mb-4 animate-spin text-blue-600"
            />

            <p className="text-gray-600">
              Cargando mascotas...
            </p>

          </div>

        )}

        {/* ERROR */}
        {!mascotasCargando && mascotasError && (

          <div className="bg-red-50 text-red-600 rounded-xl p-6 text-center">

            <p className="font-semibold">
              No se pudieron cargar las mascotas.
            </p>

            <p className="mt-2 text-sm">
              {mascotasError}
            </p>

          </div>

        )}

        {/* TARJETAS */}
        {!mascotasCargando &&
          !mascotasError &&
          mascotasFiltradas.length > 0 && (

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">

            {mascotasFiltradas.map((mascota) => (

              <div
                key={mascota.id}
                className="bg-white rounded-xl shadow-md overflow-hidden hover:shadow-xl transition"
              >

                {/* IMAGEN */}
                <div className="h-56 overflow-hidden bg-orange-50">

                  {mascota.imagen ? (

                    <img
                      src={mascota.imagen}
                      alt={mascota.nombre}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                      }}
                    />

                  ) : (

                    <div className="w-full h-full flex items-center justify-center">
                      <PawPrint
                        size={65}
                        className="text-orange-300"
                      />
                    </div>

                  )}

                </div>

                <div className="p-5">

                  {/* NOMBRE */}
                  <div className="flex justify-between items-center mb-3">

                    <h2 className="text-xl font-bold text-gray-800">
                      {mascota.nombre}
                    </h2>

                    <Heart className="text-pink-500" />

                  </div>

                  {/* INFORMACIÓN */}
                  <p className="text-gray-600 text-sm mb-2">
                    {mascota.especie} · {mascota.raza || 'Raza no especificada'}
                  </p>

                  <div className="text-gray-500 text-sm space-y-1">

                    <p>
                      Edad: {mascota.edad || 'No especificada'}
                    </p>

                    <p>
                      Sexo: {mascota.sexo || 'No especificado'}
                    </p>

                  </div>

                  {/* ESTADO */}
                  <div className="mt-4">

                    <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                      Disponible
                    </span>

                  </div>

                  {/* DETALLE */}
                  <Link
                    to={`/mascotas/${mascota.id}`}
                    className="block text-center w-full mt-5 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
                  >
                    Conocer mascota
                  </Link>

                </div>

              </div>

            ))}

          </div>

        )}

        {/* SIN RESULTADOS */}
        {!mascotasCargando &&
          !mascotasError &&
          mascotasFiltradas.length === 0 && (

          <div className="text-center bg-white rounded-xl p-10 shadow-sm mt-6">

            <PawPrint
              size={40}
              className="mx-auto text-gray-400 mb-3"
            />

            <h2 className="text-xl font-bold text-gray-700">
              No encontramos mascotas
            </h2>

            <p className="text-gray-500 mt-2">
              Intenta buscar con otro nombre o selecciona otra categoría.
            </p>

          </div>

        )}

      </div>

    </div>
  );
}
