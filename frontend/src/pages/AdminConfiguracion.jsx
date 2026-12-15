
import { useState } from 'react';
import {
  Settings,
  Store,
  MapPin,
  Phone,
  Mail,
  Clock,
  Stethoscope,
  Save,
  RotateCcw,
  CheckCircle
} from 'lucide-react';

export default function AdminConfiguracion() {
  const [guardado, setGuardado] = useState(false);

  const [configuracion, setConfiguracion] = useState({
    nombre: 'MundiPets',
    descripcion: 'Tienda de mascotas, adopciones y servicios veterinarios.',
    direccion: 'La Paz, Bolivia',
    telefono: '70000000',
    correo: 'contacto@mundipets.com',
    horario: 'Lunes a sábado: 08:00 - 18:00',
    veterinaria: 'Veterinaria MundiPets',
    telefonoVeterinaria: '70111111',
    correoVeterinaria: 'veterinaria@mundipets.com'
  });

  const actualizarCampo = (e) => {
    const { name, value } = e.target;

    setConfiguracion({
      ...configuracion,
      [name]: value
    });

    setGuardado(false);
  };

  const guardarConfiguracion = (e) => {
    e.preventDefault();
    setGuardado(true);
  };

  const restaurarConfiguracion = () => {
    setConfiguracion({
      nombre: 'MundiPets',
      descripcion: 'Tienda de mascotas, adopciones y servicios veterinarios.',
      direccion: 'La Paz, Bolivia',
      telefono: '70000000',
      correo: 'contacto@mundipets.com',
      horario: 'Lunes a sábado: 08:00 - 18:00',
      veterinaria: 'Veterinaria MundiPets',
      telefonoVeterinaria: '70111111',
      correoVeterinaria: 'veterinaria@mundipets.com'
    });

    setGuardado(false);
  };

  const Campo = ({ etiqueta, nombre, icono: Icono, tipo = 'text', multilinea = false }) => (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-2">
        {etiqueta}
      </label>

      <div className="relative">
        <div className="absolute left-3 top-3 text-gray-400">
          <Icono size={18} />
        </div>

        {multilinea ? (
          <textarea
            name={nombre}
            value={configuracion[nombre]}
            onChange={actualizarCampo}
            rows={3}
            className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-teal-500 resize-none"
          />
        ) : (
          <input
            type={tipo}
            name={nombre}
            value={configuracion[nombre]}
            onChange={actualizarCampo}
            className="w-full border border-gray-200 rounded-xl pl-10 pr-4 py-3 outline-none focus:ring-2 focus:ring-teal-500"
          />
        )}
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6">

      <div>
        <h1 className="text-2xl font-bold text-gray-800">
          Configuración
        </h1>
        <p className="text-gray-500 mt-1">
          Administra la información general y los datos de MundiPets.
        </p>
      </div>

      {guardado && (
        <div className="flex items-center gap-2 bg-green-50 border border-green-200 text-green-700 p-4 rounded-xl">
          <CheckCircle size={20} />
          <span>Los cambios se han guardado correctamente.</span>
        </div>
      )}

      <form onSubmit={guardarConfiguracion} className="space-y-6">

        {/* Información general */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-teal-50 text-teal-600 p-3 rounded-xl">
              <Store size={22} />
            </div>
            <div>
              <h2 className="font-bold text-lg text-gray-800">
                Información general
              </h2>
              <p className="text-sm text-gray-500">
                Datos principales del negocio.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Campo etiqueta="Nombre del negocio" nombre="nombre" icono={Store} />
            <Campo etiqueta="Teléfono de contacto" nombre="telefono" icono={Phone} tipo="tel" />
            <Campo etiqueta="Correo electrónico" nombre="correo" icono={Mail} tipo="email" />
            <Campo etiqueta="Dirección" nombre="direccion" icono={MapPin} />
            <div className="md:col-span-2">
              <Campo etiqueta="Descripción del negocio" nombre="descripcion" icono={Store} multilinea />
            </div>
            <div className="md:col-span-2">
              <Campo etiqueta="Horario de atención" nombre="horario" icono={Clock} />
            </div>
          </div>
        </section>

        {/* Información veterinaria */}
        <section className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="bg-purple-50 text-purple-600 p-3 rounded-xl">
              <Stethoscope size={22} />
            </div>
            <div>
              <h2 className="font-bold text-lg text-gray-800">
                Información veterinaria
              </h2>
              <p className="text-sm text-gray-500">
                Datos de contacto del servicio veterinario.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <Campo etiqueta="Nombre de la veterinaria" nombre="veterinaria" icono={Stethoscope} />
            <Campo etiqueta="Teléfono veterinario" nombre="telefonoVeterinaria" icono={Phone} tipo="tel" />
            <Campo etiqueta="Correo veterinario" nombre="correoVeterinaria" icono={Mail} tipo="email" />
          </div>
        </section>

        {/* Botones */}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            type="button"
            onClick={restaurarConfiguracion}
            className="flex items-center gap-2 px-5 py-3 rounded-xl border border-gray-300 text-gray-600 hover:bg-gray-50 transition"
          >
            <RotateCcw size={18} />
            Restaurar valores
          </button>

          <button
            type="submit"
            className="flex items-center gap-2 px-5 py-3 rounded-xl bg-teal-600 text-white hover:bg-teal-700 transition"
          >
            <Save size={18} />
            Guardar cambios
          </button>
        </div>

      </form>
    </div>
  );
}
