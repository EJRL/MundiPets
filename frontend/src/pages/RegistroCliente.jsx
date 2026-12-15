
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PawPrint, UserPlus, ArrowLeft } from 'lucide-react';

const API_BASE_URL = (
  import.meta.env.VITE_API_URL || 'http://localhost:3000'
).replace(/\/$/, '');
export default function RegistroCliente() {
  const navigate = useNavigate();

  const [datos, setDatos] = useState({
    nombre: '',
    documento: '',
    correo: '',
    telefono: '',
    direccion: '',
    password: '',
    confirmarPassword: '',
  });

  const [cargando, setCargando] = useState(false);

  function manejarCambio(e) {
    const { name, value } = e.target;

    setDatos((anterior) => ({
      ...anterior,
      [name]: value,
    }));
  }

  async function registrar(e) {
    e.preventDefault();

    if (datos.password.length < 8) {
      alert('La contraseña debe tener al menos 8 caracteres.');
      return;
    }

    if (datos.password !== datos.confirmarPassword) {
      alert('Las contraseñas no coinciden.');
      return;
    }

    try {
      setCargando(true);

      const respuesta = await fetch(
        `${API_BASE_URL}/clientes/registrar-cuenta`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            nombre: datos.nombre,
            documento: datos.documento,
            correo: datos.correo,
            telefono: datos.telefono,
            direccion: datos.direccion,
            password: datos.password,
          }),
        }
      );

      const resultado = await respuesta.json();

      if (!respuesta.ok) {
        throw new Error(
          Array.isArray(resultado.message)
            ? resultado.message.join(', ')
            : resultado.message || 'No se pudo registrar la cuenta.'
        );
      }

      alert('¡Tu cuenta fue registrada correctamente! Ahora puedes iniciar sesión.');

      navigate('/login');

    } catch (error) {
      alert(error.message || 'No se pudo conectar con el servidor.');
    } finally {
      setCargando(false);
    }
  }

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center px-4 py-10">
      <div className="bg-white w-full max-w-lg rounded-2xl shadow-lg p-8">

        <div className="text-center mb-6">
          <div className="flex justify-center mb-3">
            <div className="bg-green-100 p-4 rounded-full">
              <PawPrint size={35} className="text-green-700" />
            </div>
          </div>

          <h1 className="text-2xl font-bold text-gray-800">
            Crear cuenta
          </h1>

          <p className="text-gray-500 mt-2">
            Regístrate en MundiPets y disfruta de nuestros servicios.
          </p>
        </div>

        <form onSubmit={registrar} className="space-y-4">

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Nombre completo
            </label>
            <input
              type="text"
              name="nombre"
              value={datos.nombre}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu nombre completo"
              required
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Documento
            </label>
            <input
              type="text"
              name="documento"
              value={datos.documento}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Número de documento"
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Correo electrónico
            </label>
            <input
              type="email"
              name="correo"
              value={datos.correo}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="correo@ejemplo.com"
              required
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Teléfono
            </label>
            <input
              type="tel"
              name="telefono"
              value={datos.telefono}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu número de teléfono"
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Dirección
            </label>
            <input
              type="text"
              name="direccion"
              value={datos.direccion}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Tu dirección"
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Contraseña
            </label>
            <input
              type="password"
              name="password"
              value={datos.password}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Mínimo 8 caracteres"
              minLength={8}
              autoComplete="new-password"
              required
              disabled={cargando}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700">
              Confirmar contraseña
            </label>
            <input
              type="password"
              name="confirmarPassword"
              value={datos.confirmarPassword}
              onChange={manejarCambio}
              className="mt-1 w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-green-500 outline-none"
              placeholder="Repite tu contraseña"
              required
              disabled={cargando}
            />
          </div>

          <button
            type="submit"
            disabled={cargando}
            className="w-full bg-green-600 text-white py-3 rounded-lg font-semibold hover:bg-green-700 transition disabled:opacity-50"
          >
            <span className="flex items-center justify-center gap-2">
              <UserPlus size={19} />
              {cargando ? 'Registrando...' : 'Crear mi cuenta'}
            </span>
          </button>

        </form>

        <div className="mt-6 text-center">
          <p className="text-sm text-gray-600">
            ¿Ya tienes una cuenta?{' '}
            <Link
              to="/login"
              className="text-green-700 font-semibold hover:underline"
            >
              Inicia sesión
            </Link>
          </p>

          <Link
            to="/"
            className="inline-flex items-center gap-2 mt-4 text-sm text-gray-500 hover:text-green-700"
          >
            <ArrowLeft size={16} />
            Volver al inicio
          </Link>
        </div>

      </div>
    </div>
  );
}
