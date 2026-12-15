
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

import {
  ArrowLeft,
  PawPrint,
  Heart,
  ShieldCheck,
  Syringe,
  ClipboardList,
  RefreshCw,
} from 'lucide-react';
import { useInventario } from '../context/useInventario';

export default function DetalleMascota() {
  const { id } = useParams();

  const {
    mascotas,
    mascotasCargando,
    mascotasError,
  } = useInventario();

  const [mascota, setMascota] = useState(null);

  // Buscar la mascota correspondiente al ID de la URL
  useEffect(() => {
    const mascotaEncontrada = mascotas.find(
      (animal) => Number(animal.id) === Number(id)
    );

    setMascota(mascotaEncontrada || null);
  }, [mascotas, id]);

  // Estado de carga
  if (mascotasCargando) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <RefreshCw
          size={40}
          className="animate-spin text-blue-600 mb-4"
        />

        <p className="text-gray-600">
          Cargando información de la mascota...
        </p>
      </div>
    );
  }

  // Error de conexión
  if (mascotasError) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <PawPrint size={55} className="text-red-400 mb-4" />

        <h1 className="text-2xl font-bold text-gray-800">
          No se pudo cargar la mascota
        </h1>

        <p className="text-gray-500 mt-2 text-center">
          {mascotasError}
        </p>

        <Link
          to="/mascotas"
          className="mt-5 bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  // Mascota no encontrada
  if (!mascota) {
    return (
      <div className="min-h-screen bg-gray-50 flex flex-col items-center justify-center p-6">
        <PawPrint size={55} className="text-gray-400 mb-4" />

        <h1 className="text-2xl font-bold text-gray-800">
          Mascota no encontrada
        </h1>

        <p className="text-gray-500 mt-2">
          No encontramos una mascota con ese identificador.
        </p>

        <Link
          to="/mascotas"
          className="mt-5 bg-blue-600 text-white px-6 py-2 rounded-lg"
        >
          Volver al catálogo
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 px-6 py-10">

      <div className="max-w-6xl mx-auto">

        {/* VOLVER AL CATÁLOGO */}
        <Link
          to="/mascotas"
          className="inline-flex items-center gap-2 text-blue-600 hover:text-blue-800 mb-8"
        >
          <ArrowLeft size={20} />
          Volver al catálogo
        </Link>

        {/* INFORMACIÓN PRINCIPAL */}
        <div className="bg-white rounded-2xl shadow-md overflow-hidden">

          <div className="grid grid-cols-1 md:grid-cols-2">

            {/* IMAGEN */}
            <div className="h-80 md:h-full min-h-80 bg-orange-50">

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
                    size={90}
                    className="text-orange-300"
                  />
                </div>
              )}

            </div>

            {/* DATOS */}
            <div className="p-8">

              <span
                className={`px-4 py-1 rounded-full text-sm font-semibold ${
                  mascota.estado === 'Disponible'
                    ? 'bg-green-100 text-green-700'
                    : mascota.estado === 'Adoptada'
                      ? 'bg-blue-100 text-blue-700'
                      : 'bg-red-100 text-red-700'
                }`}
              >
                {mascota.estado}
              </span>

              <h1 className="text-4xl font-bold text-gray-800 mt-5">
                {mascota.nombre}
              </h1>

              <p className="text-gray-500 mt-2">
                {mascota.especie} · {mascota.raza || 'Raza no especificada'}
              </p>

              <div className="grid grid-cols-2 gap-4 mt-8">

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-500 text-sm">
                    Edad
                  </p>

                  <p className="font-bold text-gray-800">
                    {mascota.edad || 'No especificada'}
                  </p>
                </div>

                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-500 text-sm">
                    Sexo
                  </p>

                  <p className="font-bold text-gray-800">
                    {mascota.sexo || 'No especificado'}
                  </p>
                </div>

              </div>

              {/* DESCRIPCIÓN */}
              <h2 className="text-xl font-bold text-gray-800 mt-8">
                Sobre {mascota.nombre}
              </h2>

              <p className="text-gray-600 mt-3 leading-relaxed">
                {mascota.descripcion ||
                  'Todavía no se ha registrado una descripción para esta mascota.'}
              </p>

              <div className="mt-6 flex items-center gap-2">
                <Heart className="text-pink-500" size={22} />

                <span className="text-gray-700">
                  {mascota.estado === 'Disponible'
                    ? 'Esta mascota está buscando un hogar.'
                    : mascota.estado === 'Adoptada'
                      ? 'Esta mascota ya fue adoptada.'
                      : 'Esta mascota no está disponible actualmente.'}
                </span>
              </div>

            </div>
          </div>
        </div>

        {/* INFORMACIÓN GENERAL */}
        <div className="bg-white rounded-xl shadow-md p-7 mt-8">

          <div className="flex items-center gap-3 mb-4">
            <PawPrint className="text-blue-600" size={27} />

            <h2 className="text-2xl font-bold text-gray-800">
              Información de {mascota.nombre}
            </h2>
          </div>

          <p className="text-gray-600 leading-relaxed">
            Esta información corresponde al registro de la mascota
            almacenado en la base de datos de MundiPets.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-5">

            <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg">
              <ShieldCheck className="text-green-600" size={23} />

              <div>
                <p className="text-sm text-gray-500">
                  Identificador
                </p>

                <p className="font-semibold text-gray-800">
                  #{mascota.id}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg">
              <ClipboardList className="text-blue-600" size={23} />

              <div>
                <p className="text-sm text-gray-500">
                  Estado actual
                </p>

                <p className="font-semibold text-gray-800">
                  {mascota.estado}
                </p>
              </div>
            </div>

          </div>

        </div>

        {/* VACUNAS Y SALUD */}
        <div className="bg-white rounded-xl shadow-md p-7 mt-8">

          <div className="flex items-center gap-3 mb-5">
            <Syringe className="text-blue-600" size={27} />

            <h2 className="text-2xl font-bold text-gray-800">
              Vacunas y salud
            </h2>
          </div>

          <p className="text-gray-600 leading-relaxed">
            El historial de vacunas y los datos médicos todavía
            no están registrados en la base de datos.
            Para conocer esta información, consulta con el
            personal veterinario de MundiPets.
          </p>

        </div>

      </div>
    </div>
  );
}
